import {
  assignedBrakemen,
  consistBrakeRule,
  storedBrakemen,
} from './train-brakemen';
import { brakeVmaxKmh } from './brake-vmax';
import { formationVehicles } from './transfer-formation-rules';
import type {
  Consist,
  GameState,
  Leg,
  Network,
  Vehicle,
} from '../shared/types';
import { consistLength } from './track';
import { locomotiveClass } from './locomotive-classes';

import { KMH, SERVICE_BRAKE } from './motion-constants';
export { KMH, SERVICE_BRAKE } from './motion-constants';
export const SHUNTING_LIMIT = 25 * KMH;
export const DIVERGING_LIMIT = 40 * KMH;
const LOOKAHEAD = 0.1;

export type PathReason = 'Gleisabschnitt' | 'abzweigende Weiche';
export type VmaxReason =
  'Lok' | 'Wagen' | 'Tender voraus' | 'Rangierfahrt' | 'Bremsregel';
export type Vmax = { limit: number; reason: VmaxReason };
type Restriction = {
  from: number;
  to: number;
  limit: number;
  reason: PathReason;
};

function legEnd(network: Network, leg: Leg) {
  const edge = network.edges[leg.edgeId];
  return leg.direction === 1 ? edge.to : edge.from;
}

function divergingTurnout(
  network: Network,
  legs: [Leg, Leg],
  boundary: number,
): Restriction | null {
  const sw = network.switches.find(
    (sw) => sw.nodeId === legEnd(network, legs[0]),
  );
  if (!sw) return null;
  const branch = legs[0].edgeId === sw.stem ? legs[1].edgeId : legs[0].edgeId;
  if (branch !== sw.branches[1]) return null;
  const layout = network.turnouts.find((t) => t.switchId === sw.id);
  const before = layout?.clearance[legs[0].edgeId] ?? 0;
  const after = layout?.clearance[legs[1].edgeId] ?? 0;
  return {
    from: boundary - before,
    to: boundary + after,
    limit: DIVERGING_LIMIT,
    reason: 'abzweigende Weiche',
  };
}

export function pathRestrictions(network: Network, path: Leg[]) {
  const out: Restriction[] = [];
  let start = 0;
  path.forEach((leg, i) => {
    const edge = network.edges[leg.edgeId];
    const end = start + edge.geometry.length;
    out.push({
      from: start,
      to: end,
      limit: edge.speedLimit,
      reason: 'Gleisabschnitt',
    });
    const next = path[i + 1];
    const turnout = next && divergingTurnout(network, [leg, next], end);
    if (turnout) out.push(turnout);
    start = end;
  });
  return out;
}

export const TENDER_FIRST_LIMIT = 45 * KMH;

export function tenderFirst(v: Vehicle) {
  return (
    v.kind === 'locomotive' &&
    v.facing === -1 &&
    !!locomotiveClass(v.model)?.tender
  );
}

function vehicleVmax(v: Vehicle): Vmax {
  const own = v.maxSpeed * KMH;
  if (tenderFirst(v) && TENDER_FIRST_LIMIT < own)
    return { limit: TENDER_FIRST_LIMIT, reason: 'Tender voraus' };
  return { limit: own, reason: v.kind === 'locomotive' ? 'Lok' : 'Wagen' };
}

const strictest = (limits: Vmax[]) =>
  limits.reduce((best, x) => (x.limit < best.limit ? x : best));

type Brakemen = string[] | undefined;

function brakeVmax(
  s: GameState,
  c: Consist,
  capKmh: number,
  brakemen: Brakemen,
): Vmax {
  const vehicles = formationVehicles(c.vehicleIds.map((id) => s.vehicles[id]));
  const rule = consistBrakeRule(s, c);
  const men = brakemen ?? assignedBrakemen(s, c);
  const kmh = brakeVmaxKmh(vehicles, rule, men, capKmh);
  return { limit: kmh * KMH, reason: 'Bremsregel' };
}

const cache = new Map<string, Vmax>();
const CACHE_SIZE = 512;

function vmaxKey(
  s: GameState,
  c: Consist,
  mode: Consist['movementMode'],
  brakemen: Brakemen,
) {
  const vehicles = c.vehicleIds.map((id) => {
    const v = s.vehicles[id];
    return [id, v.model, v.load, v.facing, v.maxSpeed, v.brakeCab];
  });
  const men = brakemen ?? storedBrakemen(s, c);
  const brakes = [consistBrakeRule(s, c), brakemen ? 'set' : 'auto', men];
  return JSON.stringify([mode, brakes, vehicles]);
}

function computeVmax(
  s: GameState,
  c: Consist,
  mode: Consist['movementMode'],
  brakemen: Brakemen,
) {
  const own = strictest(c.vehicleIds.map((id) => vehicleVmax(s.vehicles[id])));
  if (mode === 'shunt')
    return strictest([own, { limit: SHUNTING_LIMIT, reason: 'Rangierfahrt' }]);
  return strictest([own, brakeVmax(s, c, own.limit / KMH, brakemen)]);
}

export function consistVmax(
  s: GameState,
  c: Consist,
  mode: Consist['movementMode'] = c.movementMode,
  brakemen?: string[],
): Vmax {
  const key = vmaxKey(s, c, mode, brakemen);
  const known = cache.get(key);
  if (known) return known;
  const result = computeVmax(s, c, mode, brakemen);
  if (cache.size >= CACHE_SIZE) cache.clear();
  cache.set(key, result);
  return result;
}

export function vehicleLimit(s: GameState, c: Consist) {
  return consistVmax(s, c).limit;
}

export function speedLimit(s: GameState, c: Consist, horizon = 0) {
  if (c.cab) return s.vehicles[c.cab.locomotiveId].maxSpeed * KMH;
  const rear = c.head - consistLength(s, c);
  const end = c.target ?? c.head;
  let limit = vehicleLimit(s, c);
  for (const r of pathRestrictions(s.network, c.path)) {
    if (r.to <= rear || r.from > end) continue;
    const ahead = r.from - c.head - c.speed * (LOOKAHEAD + horizon);
    limit = Math.min(
      limit,
      ahead <= 0
        ? r.limit
        : Math.sqrt(r.limit * r.limit + 2 * SERVICE_BRAKE * ahead),
    );
  }
  return limit;
}

export type LimitReason = VmaxReason | PathReason;

export function currentVmax(s: GameState, c: Consist) {
  const rear = c.head - consistLength(s, c);
  const touched = pathRestrictions(s.network, c.path).filter(
    (r) => r.to > rear && r.from <= c.head,
  );
  return touched.reduce<{ limit: number; reason: LimitReason }>(
    (best, r) =>
      r.limit < best.limit ? { limit: r.limit, reason: r.reason } : best,
    consistVmax(s, c),
  );
}
