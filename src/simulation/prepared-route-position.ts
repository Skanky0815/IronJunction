import type { GameState, PreparedRoute, TrackPosition } from '../shared/types';
import { locate } from './track';

function legIndex(p: PreparedRoute, at: Omit<TrackPosition, 'distance'>) {
  return p.path.findIndex(
    (leg) => leg.edgeId === at.edgeId && leg.direction === at.direction,
  );
}

export function userBeforeSignal(
  s: GameState,
  p: PreparedRoute,
  signalId: string,
) {
  const c = s.consists.find((x) => x.id === p.usedBy);
  const signal = s.network.signals.find((x) => x.id === signalId);
  if (!c || !signal || c.offstage) return false;
  const front = locate(s.network, c.path, c.head);
  const i = legIndex(p, front),
    j = legIndex(p, signal.position);
  if (i < 0 || j < 0) return false;
  if (i !== j) return i < j;
  return (signal.position.distance - front.distance) * front.direction > 1e-7;
}
