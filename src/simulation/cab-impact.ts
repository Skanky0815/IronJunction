import type { Consist, GameState, Leg, Vehicle } from '../shared/types';
import { activeProfile } from '../shared/cab-profile';
import { brakeDeceleration } from './cab-brakes';
import { bufferDistance } from './engine-move';
import { book } from './ledger';
import { bufferCost, wearsOut } from './locomotive-condition';
import { inspect, trouble } from './locomotive-damage';
import { KMH } from './motion-constants';
import { driverCall, radio, voiced } from './radio';
import { clearance } from './signalling';
import { locate, occupancy, pathLength, transitions } from './track';
import { voiceText } from '../shared/voice-lines';

export const IMPACT_KMH = { shock: 5, damage: 10 };
export const BUFFER_STOP_REPAIR = 80;
const REACTION = 6;

export type Obstacle = { kind: 'vehicle' | 'buffer'; at: number };

function pathAhead(s: GameState, c: Consist, horizon: number) {
  const path: Leg[] = [...c.path];
  let end = pathLength(s.network, path);
  while (end < c.head + horizon) {
    const next = transitions(s.network, path.at(-1)!);
    if (next.length !== 1 || path.some((l) => l.edgeId === next[0].edgeId))
      break;
    path.push(next[0]);
    end += s.network.edges[next[0].edgeId].geometry.length;
  }
  return path;
}

export function obstacleAhead(
  s: GameState,
  c: Consist,
  horizon = 0,
): Obstacle | null {
  const ahead = { ...c, path: pathAhead(s, c, horizon) };
  const free = clearance(s, ahead);
  const buffer = bufferDistance(s, ahead);
  const room = Math.min(free, buffer);
  if (room === Infinity) return null;
  return { kind: free <= buffer ? 'vehicle' : 'buffer', at: c.head + room };
}

export function contactAhead(s: GameState, c: Consist) {
  if (!c.cab || c.target === null) return null;
  const obstacle = obstacleAhead(s, c);
  return obstacle && obstacle.at <= c.target + 1e-3 ? obstacle : null;
}

function fullBrake(s: GameState, c: Consist) {
  const max = activeProfile(s, c.cab!).brakes.cylinderBar;
  const cab = { ...c.cab!, trainBar: max, directBar: max };
  return brakeDeceleration(s, { ...c, cab }, max);
}

function stoppingRoom(s: GameState, c: Consist) {
  const safe = IMPACT_KMH.shock * KMH;
  if (c.speed <= safe) return 0;
  const braking = (c.speed ** 2 - safe ** 2) / (2 * fullBrake(s, c));
  return braking + c.speed * REACTION;
}

function tooFast(s: GameState, c: Consist) {
  const room = stoppingRoom(s, c);
  if (!room || c.target === null) return false;
  const at = obstacleAhead(s, c, room)?.at ?? Infinity;
  if (!c.cab!.rolling && at > c.target + 1e-3) return false;
  return at - c.head <= room;
}

function shout(s: GameState, c: Consist, kind: string) {
  const call = voiced(driverCall(s, c), 'engine-warning', { kind });
  radio(s, call, voiceText(call.line, undefined, 'standard')!, 'warning');
}

export function warnImpact(s: GameState, c: Consist) {
  const cab = c.cab;
  if (!cab) return;
  if (!tooFast(s, c)) return void delete cab.hasty;
  if (cab.hasty) return;
  cab.hasty = true;
  shout(s, c, 'impact');
}

function struckVehicle(s: GameState, c: Consist) {
  const path = pathAhead(s, c, 1);
  const at = locate(s.network, path, c.head + 0.1);
  const hit = occupancy(s).find(
    (o) =>
      o.consistId !== c.id &&
      o.edgeId === at.edgeId &&
      o.low <= at.distance + 0.1 &&
      o.high >= at.distance - 0.1,
  );
  const other = s.consists.find((x) => x.id === hit?.consistId);
  if (!other) return null;
  const tip = locate(s.network, other.path, other.head);
  const leads =
    tip.edgeId === at.edgeId && Math.abs(tip.distance - at.distance) < 0.5;
  return s.vehicles[other.vehicleIds.at(leads ? 0 : -1)!];
}

function damageBuffers(s: GameState, v: Vehicle) {
  if (v.trouble?.buffers) return 0;
  const cost = Math.round(bufferCost(v));
  if (wearsOut(v)) trouble(v).buffers = true;
  else book(s, 'Reparatur', -cost, `Puffer beschädigt · ${v.number}`);
  return cost;
}

function damageBufferStop(s: GameState, c: Consist) {
  const track = s.network.edges[locate(s.network, c.path, c.head).edgeId].name;
  book(s, 'Reparatur', -BUFFER_STOP_REPAIR, `Prellbock beschädigt · ${track}`);
  return BUFFER_STOP_REPAIR;
}

export function judgeImpact(
  s: GameState,
  c: Consist,
  { kind }: Obstacle,
  speed: number,
) {
  const kmh = speed / KMH;
  if (kmh <= IMPACT_KMH.shock) return;
  if (kmh < IMPACT_KMH.damage) return shout(s, c, 'shock');
  const struck = kind === 'vehicle' ? struckVehicle(s, c) : null;
  let cost = damageBuffers(s, s.vehicles[c.vehicleIds[0]]);
  if (struck) cost += damageBuffers(s, struck);
  if (kind === 'buffer') cost += damageBufferStop(s, c);
  const what = kind === 'buffer' ? 'Puffer und Prellbock' : 'Puffer';
  const facts = cost
    ? `${what} beschädigt: ${cost} M Reparatur.`
    : 'Die Puffer waren schon beschädigt.';
  inspect(s, c.cab!.locomotiveId, `impact-${kind}`, facts);
}
