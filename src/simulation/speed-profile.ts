import { transferBrakeRule } from './transfer-formation';
import { freightBrakeRule } from './freight-brakes';
import type {
  Consist,
  GameState,
  Leg,
  Network,
  Vehicle,
} from '../shared/types';
import { consistLength } from './track';
import { locomotiveClass } from './locomotive-classes';

export const KMH = 1 / 3.6;
export const SHUNTING_LIMIT = 25 * KMH;
export const DIVERGING_LIMIT = 40 * KMH;
export const SERVICE_BRAKE = 0.65;
const LOOKAHEAD = 0.1;

type Restriction = { from: number; to: number; limit: number };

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
  };
}

export function pathRestrictions(network: Network, path: Leg[]) {
  const out: Restriction[] = [];
  let start = 0;
  path.forEach((leg, i) => {
    const edge = network.edges[leg.edgeId];
    const end = start + edge.geometry.length;
    out.push({ from: start, to: end, limit: edge.speedLimit });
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

function maxSpeed(v: Vehicle) {
  const limit = v.maxSpeed * KMH;
  return tenderFirst(v) ? Math.min(limit, TENDER_FIRST_LIMIT) : limit;
}

export function vehicleLimit(s: GameState, c: Consist) {
  const trip = s.transfers.trips.find((t) => t.consistId === c.id);
  return Math.min(
    c.movementMode === 'shunt' ? SHUNTING_LIMIT : Infinity,
    c.movementMode === 'train' && c.id === s.freight?.consistId
      ? freightBrakeRule(s).speedKmh * KMH
      : Infinity,
    trip && c.train?.category === 'Üb'
      ? transferBrakeRule(s, trip.neighbourId).speedKmh * KMH
      : Infinity,
    ...c.vehicleIds.map((id) => maxSpeed(s.vehicles[id])),
  );
}

export function speedLimit(s: GameState, c: Consist, horizon = 0) {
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
