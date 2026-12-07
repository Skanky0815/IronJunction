import type {
  GameState,
  Leg,
  MovementMode,
  Network,
  StopMarker,
} from '../shared/types';

export function stopBoard(
  network: Network,
  edgeId: string,
  direction: 1 | -1,
  kinds: StopMarker['kind'][] = ['stop', 'bufferStop'],
) {
  return (network.stopMarkers ?? []).find(
    (m) =>
      kinds.includes(m.kind) &&
      m.position.edgeId === edgeId &&
      m.position.direction === direction,
  );
}
export function limitsMovement(marker: StopMarker, mode: MovementMode) {
  return (
    marker.kind === 'bufferStop' ||
    (marker.kind === 'shuntLimit' && mode === 'shunt')
  );
}
function markerAlongLeg(marker: StopMarker, leg: Leg, length: number) {
  return leg.direction === 1
    ? marker.position.distance
    : length - marker.position.distance;
}
export function permitted(s: GameState, consistId: string, markerId: string) {
  return (s.shuntPermits ?? []).some(
    (p) => p.consistId === consistId && p.markerId === markerId,
  );
}
function limitsOnLeg(
  s: GameState,
  leg: Leg,
  mode: MovementMode,
  consistId?: string,
) {
  return (s.network.stopMarkers ?? []).filter(
    (marker) =>
      marker.position.edgeId === leg.edgeId &&
      marker.position.direction === leg.direction &&
      limitsMovement(marker, mode) &&
      !(consistId && permitted(s, consistId, marker.id)),
  );
}
export function limitAhead(
  s: GameState,
  path: Leg[],
  from: number,
  to: number,
  mode: MovementMode,
  consistId?: string,
) {
  let start = 0;
  let found: { marker: StopMarker; at: number } | null = null;
  for (const [i, leg] of path.entries()) {
    const length = s.network.edges[leg.edgeId].geometry.length;
    for (const marker of limitsOnLeg(s, leg, mode, consistId)) {
      const at = start + markerAlongLeg(marker, leg, length);
      if (at < from - 1e-7 || at >= to - 1e-7) continue;
      if (intoBranch(marker, path.slice(i + 1))) continue;
      if (!found || at < found.at) found = { marker, at };
    }
    start += length;
  }
  return found;
}
export const intoBranch = (marker: StopMarker, beyond: Leg[]) =>
  !!marker.branches?.length &&
  beyond.some((leg) => marker.branches!.includes(leg.edgeId));
export function limitMessage(marker: StopMarker) {
  return marker.kind === 'bufferStop'
    ? `${marker.name}: Ziel liegt hinter der Haltscheibe.`
    : `${marker.name}: Rangierfahrten enden vor der Tafel.`;
}
