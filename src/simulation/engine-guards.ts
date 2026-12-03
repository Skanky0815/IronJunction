import type { Consist, GameState, Leg } from '../shared/types';
import { cargoBusy } from './cargo';

const SHUNTING_ONLY_EDGES = ['depot', 'shed', 'coal', 'saw', 'mine', 'works'];
export type Goal = { edgeId: string; distance: number };
export function usesShuntingOnlyTrack(legs: Leg[]) {
  return legs.some((l) => SHUNTING_ONLY_EDGES.includes(l.edgeId));
}
export function powered(s: GameState, c: Consist) {
  return c.vehicleIds.some((id) => s.vehicles[id].kind === 'locomotive');
}
export function stopped(s: GameState, c: Consist) {
  if (c.offstage)
    throw Error('Dieser Verband steht außerhalb der Betriebsstelle.');
  if (cargoBusy(s, c)) throw Error('Ladearbeiten zuerst abschließen.');
  if (c.service) throw Error('Versorgung oder Reparatur zuerst abschließen.');
  if (c.speed !== 0 || c.target !== null)
    throw Error('Verband zuerst anhalten.');
  if (s.reservations.some((r) => r.consistId === c.id))
    throw Error('Fahrstraße zuerst manuell auflösen.');
}
export function validTarget(s: GameState, goal: Goal) {
  const edge = s.network.edges[goal.edgeId];
  if (
    !edge ||
    !Number.isFinite(goal.distance) ||
    goal.distance < 0 ||
    goal.distance > edge.geometry.length
  )
    throw Error('Ungültiger Zielpunkt.');
  return edge;
}
export function signalEnabled(s: GameState, signalId: string) {
  return !!s.network.signals.find((signal) => signal.id === signalId)?.enabled;
}
export function signalWaitText(signalId: string) {
  return `Wartet vor Signal ${signalId}`;
}
