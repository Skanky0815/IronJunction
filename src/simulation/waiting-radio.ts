import type { Consist, GameState } from '../shared/types';
import { automaticConsist } from './freight';
import { locate, occupancy, routeTo } from './track';
import { driverCall, radio, voiced } from './radio';
import { trainLabel } from './train-numbers';
import { locomotiveShort } from './locomotive-classes';

function routeEdges(s: GameState, c: Consist) {
  const goal = c.journey!;
  const front = locate(s.network, c.path, c.head);
  const route = routeTo(s.network, front, goal.edgeId, goal.distance, 'all');
  return route ? route.legs.map((l) => l.edgeId) : [];
}

function claims(s: GameState, other: Consist) {
  const reserved = s.reservations
    .filter((r) => r.consistId === other.id)
    .flatMap((r) => r.sections.map((x) => x.edgeId));
  const occupied = occupancy(s)
    .filter((o) => o.consistId === other.id)
    .map((o) => o.edgeId);
  return new Set([...reserved, ...occupied]);
}

export function blockingTrain(s: GameState, c: Consist) {
  const edges = routeEdges(s, c);
  let best: { other: Consist; index: number } | null = null;
  for (const other of s.consists) {
    if (other === c || other.offstage) continue;
    const held = claims(s, other);
    const index = edges.findIndex((e) => held.has(e));
    if (index >= 0 && (!best || index < best.index)) best = { other, index };
  }
  return best && trainLabel(best.other.train) ? best.other : null;
}

const waiting = (s: GameState, c: Consist) =>
  !!c.journey &&
  !c.offstage &&
  c.speed === 0 &&
  !automaticConsist(s, c) &&
  (c.target === null ||
    c.stopReason === 'signal' ||
    c.stopReason === 'occupied');

function report(s: GameState, c: Consist, other: Consist) {
  const loco = c.vehicleIds.find((id) => s.vehicles[id].kind === 'locomotive');
  const own = loco ? locomotiveShort(s.vehicles[loco]) : 'Lok';
  const train = trainLabel(other.train);
  radio(
    s,
    voiced(driverCall(s, c), 'waiting-for-train', { own, train }),
    `Hier ${own}. Wartet auf ${train}.`,
  );
}

function checkConsist(s: GameState, c: Consist) {
  const other = waiting(s, c) ? blockingTrain(s, c) : null;
  if (!other) return void delete c.waitingFor;
  if (c.waitingFor === other.id) return;
  c.waitingFor = other.id;
  report(s, c, other);
}

export function tickWaitingRadio(s: GameState, dt: number) {
  if (Math.floor(s.time) === Math.floor(s.time - dt)) return;
  for (const c of s.consists) if (c.journey || c.waitingFor) checkConsist(s, c);
}
