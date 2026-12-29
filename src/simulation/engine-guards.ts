import { shuntingTrack } from '../shared/level-interlocking';
import type { Consist, GameState, Leg, Network } from '../shared/types';
import { cargoBusy } from './cargo';
import { blockSignalReason } from './block-signals';
import { winched, winchReaches, working } from './locomotive-condition';

export type Goal = { edgeId: string; distance: number };
export function usesShuntingOnlyTrack(network: Network, legs: Leg[]) {
  return legs.some((l) => shuntingTrack(network, l.edgeId));
}
export function trainOnShuntingTrack(s: GameState, c: Consist, legs: Leg[]) {
  return c.movementMode === 'train' && usesShuntingOnlyTrack(s.network, legs);
}
export function hasLocomotive(s: GameState, c: Consist) {
  return c.vehicleIds.some((id) => s.vehicles[id].kind === 'locomotive');
}
export function powered(s: GameState, c: Consist) {
  return c.vehicleIds.some((id) => working(s.vehicles[id]));
}
export function requireDrive(s: GameState, c: Consist, edgeId: string) {
  if (winched(s, c)) {
    if (winchReaches(s, c, edgeId)) return;
    throw Error('Die Winde zieht nur zwischen Drehscheibe und Lokstand.');
  }
  requireSteam(s, c);
}
export function requireSteam(s: GameState, c: Consist) {
  if (powered(s, c) || winched(s, c)) return;
  throw Error(
    hasLocomotive(s, c)
      ? 'Die Lok ist liegen geblieben und muss geschleppt werden.'
      : 'Dieser Verband benötigt eine Lokomotive.',
  );
}
export function stopped(s: GameState, c: Consist, duringCargo = false) {
  if (c.offstage)
    throw Error('Dieser Verband steht außerhalb der Betriebsstelle.');
  if (!duringCargo && cargoBusy(s, c))
    throw Error('Ladearbeiten zuerst abschließen.');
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
export function signalEnabled(
  s: GameState,
  signalId: string,
  consistId?: string,
) {
  const signal = s.network.signals.find((x) => x.id === signalId);
  if (signal?.blockPost) return !blockSignalReason(s, signal, consistId);
  return !!signal?.enabled;
}
export function signalWaitText(signalId: string) {
  return `Wartet vor Signal ${signalId}`;
}
