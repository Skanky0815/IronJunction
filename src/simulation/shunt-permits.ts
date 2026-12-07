import type { GameState } from '../shared/types';
import { emit } from './engine-events';
import { occupantsLabel } from './labels';
import { locate } from './track';
import { permitted } from './stop-markers';

export const BEYOND_SHUNT_LIMIT =
  'FDL-Freigabe zum Rangieren über den Rangierhalt nötig.';

function limitMarker(s: GameState, markerId: string) {
  const marker = s.network.stopMarkers.find(
    (m) => m.id === markerId && m.kind === 'shuntLimit',
  );
  if (!marker) throw Error('Unbekannter Rangierhalt.');
  return marker;
}

function consistName(s: GameState, consistId: string) {
  const c = s.consists.find((c) => c.id === consistId);
  if (!c) throw Error('Verband nicht gefunden.');
  return occupantsLabel(s, [c.id]);
}

export function setShuntPermit(
  s: GameState,
  command: { consistId: string; markerId: string; granted: boolean },
) {
  const marker = limitMarker(s, command.markerId);
  const name = consistName(s, command.consistId);
  s.shuntPermits = s.shuntPermits.filter(
    (p) => p.consistId !== command.consistId || p.markerId !== marker.id,
  );
  if (!command.granted)
    return emit(s, `Freigabe für ${name} über ${marker.name} zurückgenommen.`);
  s.shuntPermits.push({
    consistId: command.consistId,
    markerId: marker.id,
    passed: false,
  });
  emit(s, `FDL: ${name} darf über ${marker.name} rangieren.`, 'success');
}

export function dropShuntPermits(s: GameState, consistId: string) {
  s.shuntPermits = s.shuntPermits.filter((p) => p.consistId !== consistId);
}

function beyond(s: GameState, consistId: string, markerId: string) {
  const c = s.consists.find((c) => c.id === consistId)!;
  const marker = limitMarker(s, markerId);
  const front = locate(s.network, c.path, c.head);
  return (
    front.edgeId === marker.position.edgeId &&
    (front.distance - marker.position.distance) * marker.position.direction >
      1e-6
  );
}

export function tickShuntPermits(s: GameState) {
  if (!s.shuntPermits.length) return;
  s.shuntPermits = s.shuntPermits.filter((p) => {
    const c = s.consists.find((c) => c.id === p.consistId);
    if (!c || c.offstage) return false;
    if (!p.passed && beyond(s, p.consistId, p.markerId)) p.passed = true;
    return !(p.passed && c.target === null && !c.journey);
  });
}

export function hasShuntPermit(
  s: GameState,
  consistId: string,
  markerId: string,
) {
  return permitted(s, consistId, markerId);
}

export function boxShuntLimits(s: GameState, boxId: string) {
  return s.network.stopMarkers.filter(
    (m) => m.kind === 'shuntLimit' && m.interlockingId === boxId,
  );
}

function nearEdges(s: GameState, edgeId: string) {
  const edge = s.network.edges[edgeId];
  return Object.values(s.network.edges)
    .filter((e) => [e.from, e.to].some((n) => n === edge.from || n === edge.to))
    .map((e) => e.id);
}

export function shuntLimitCandidates(s: GameState, markerId: string) {
  const marker = limitMarker(s, markerId);
  const edges = nearEdges(s, marker.position.edgeId);
  const waiting = [
    ...(s.freight?.waitReason === BEYOND_SHUNT_LIMIT
      ? [s.freight.consistId]
      : []),
    ...s.consists
      .filter((c) => c.pullOut?.requested && c.pullOut.markerId === markerId)
      .map((c) => c.id),
  ];
  const near = s.consists
    .filter(
      (c) =>
        !c.offstage &&
        c.vehicleIds.some((id) => s.vehicles[id].kind === 'locomotive') &&
        edges.includes(locate(s.network, c.path, c.head).edgeId),
    )
    .map((c) => c.id);
  const permits = s.shuntPermits
    .filter((p) => p.markerId === markerId)
    .map((p) => p.consistId);
  return [...new Set([...waiting, ...permits, ...near])].map((id) => ({
    consistId: id,
    name: consistName(s, id),
    waiting: waiting.includes(id),
    granted: permitted(s, id, markerId),
  }));
}
