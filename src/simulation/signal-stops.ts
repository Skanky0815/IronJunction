import { signalControlsMovement } from './interlocking-system';
import type { Consist, GameState, Signal } from '../shared/types';
import { locate, routeTo } from './track';

export function nextClosedSignal(
  s: GameState,
  c: Consist,
  edgeId: string,
  distance: number,
  planSwitches = false,
  forceHalt: boolean | ((signal: Signal) => boolean) = false,
) {
  const front = locate(s.network, c.path, c.head);
  const route = routeTo(s.network, front, edgeId, distance, planSwitches);
  if (!route) return null;
  let coordinate = -(front.direction === 1
    ? front.distance
    : s.network.edges[front.edgeId].geometry.length - front.distance);
  const found: {
    signalId: string;
    edgeId: string;
    distance: number;
    ahead: number;
  }[] = [];
  for (const leg of route.legs) {
    const length = s.network.edges[leg.edgeId].geometry.length;
    for (const signal of s.network.signals) {
      if (
        !signalControlsMovement(s.network, signal, c.movementMode) ||
        (signal.enabled &&
          !(typeof forceHalt === 'function' ? forceHalt(signal) : forceHalt)) ||
        signal.position.edgeId !== leg.edgeId ||
        signal.position.direction !== leg.direction
      )
        continue;
      const ahead =
        coordinate +
        (leg.direction === 1
          ? signal.position.distance
          : length - signal.position.distance);
      if (ahead < -1e-7 || ahead > route.distance + 1e-7) continue;
      found.push({
        signalId: signal.id,
        edgeId: signal.position.edgeId,
        distance: signal.position.distance - leg.direction * 5,
        ahead,
      });
    }
    coordinate += length;
  }
  return found.sort((a, b) => a.ahead - b.ahead)[0] ?? null;
}
