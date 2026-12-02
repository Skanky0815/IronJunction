import { SIGNAL_STOP_DISTANCE } from './stop-distance';
import { blockSignalReason } from './block-signals';
import { signalControlsMovement } from './interlocking-system';
import type { Consist, GameState, Leg, Signal } from '../shared/types';
import { locate, routeTo } from './track';

type HaltRequest = boolean | ((signal: Signal) => boolean);
type SignalStop = {
  signalId: string;
  edgeId: string;
  distance: number;
  ahead: number;
};
function showsHalt(
  c: Consist,
  s: GameState,
  signal: Signal,
  forceHalt: HaltRequest,
) {
  if (!signalControlsMovement(s.network, signal, c.movementMode)) return false;
  if (signal.blockPost) return !!blockSignalReason(s, signal, c.id);
  const forced =
    typeof forceHalt === 'function' ? forceHalt(signal) : forceHalt;
  return !signal.enabled || forced;
}
function onLeg(signal: Signal, leg: Leg) {
  return (
    signal.position.edgeId === leg.edgeId &&
    signal.position.direction === leg.direction
  );
}
function stopsOnLeg(
  s: GameState,
  c: Consist,
  leg: Leg,
  coordinate: number,
  routeDistance: number,
  forceHalt: HaltRequest,
) {
  const length = s.network.edges[leg.edgeId].geometry.length;
  const found: SignalStop[] = [];
  for (const signal of s.network.signals) {
    if (!onLeg(signal, leg) || !showsHalt(c, s, signal, forceHalt)) continue;
    const offset =
      leg.direction === 1
        ? signal.position.distance
        : length - signal.position.distance;
    const ahead = coordinate + offset;
    if (ahead < -1e-7 || ahead > routeDistance + 1e-7) continue;
    found.push({
      signalId: signal.id,
      edgeId: signal.position.edgeId,
      distance: signal.position.distance - leg.direction * SIGNAL_STOP_DISTANCE,
      ahead,
    });
  }
  return found;
}
export function nextClosedSignal(
  s: GameState,
  c: Consist,
  edgeId: string,
  distance: number,
  planSwitches = false,
  forceHalt: HaltRequest = false,
) {
  const front = locate(s.network, c.path, c.head);
  const route = routeTo(s.network, front, edgeId, distance, planSwitches);
  if (!route) return null;
  let coordinate = -(front.direction === 1
    ? front.distance
    : s.network.edges[front.edgeId].geometry.length - front.distance);
  const found: SignalStop[] = [];
  for (const leg of route.legs) {
    found.push(...stopsOnLeg(s, c, leg, coordinate, route.distance, forceHalt));
    coordinate += s.network.edges[leg.edgeId].geometry.length;
  }
  return found.sort((a, b) => a.ahead - b.ahead)[0] ?? null;
}
