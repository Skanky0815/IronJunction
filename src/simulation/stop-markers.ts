import type {
  GameState,
  Leg,
  MovementMode,
  Network,
  StopMarker,
} from '../shared/types';

// Trackside stop markers (#22): Halttafeln, Rangierhalttafeln (Ra 10) and
// buffer stops with stop disc (Sh 2) are directed track objects. They replace
// fixed stopping distances and limit movements independently of signals.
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
// Markers that limit a movement of this mode: buffer stops always, shunting
// limits only for shunting movements.
export function limitsMovement(marker: StopMarker, mode: MovementMode) {
  return (
    marker.kind === 'bufferStop' ||
    (marker.kind === 'shuntLimit' && mode === 'shunt')
  );
}
// The first limiting marker strictly ahead of `from` (path coordinate of the
// front) up to `to`, in path coordinates.
export function limitAhead(
  s: GameState,
  path: Leg[],
  from: number,
  to: number,
  mode: MovementMode,
) {
  let start = 0;
  let found: { marker: StopMarker; at: number } | null = null;
  for (const leg of path) {
    const length = s.network.edges[leg.edgeId].geometry.length;
    for (const marker of s.network.stopMarkers ?? []) {
      if (
        marker.position.edgeId !== leg.edgeId ||
        marker.position.direction !== leg.direction ||
        !limitsMovement(marker, mode)
      )
        continue;
      const at =
        start +
        (leg.direction === 1
          ? marker.position.distance
          : length - marker.position.distance);
      // A marker exactly at the front is passed by any forward movement.
      if (at < from - 1e-7 || at >= to - 1e-7) continue;
      if (!found || at < found.at) found = { marker, at };
    }
    start += length;
  }
  return found;
}
export function limitMessage(marker: StopMarker) {
  return marker.kind === 'bufferStop'
    ? `${marker.name}: Ziel liegt hinter der Haltscheibe.`
    : `${marker.name}: Rangierfahrten enden vor der Tafel.`;
}
