import { signalName } from '../shared/signal-labels';
import type { GameState, PreparedRoute, Signal } from '../shared/types';
import {
  controlsGroup,
  groupMainForGround,
  jointShuntSignals,
  trainMainForGround,
} from './interlocking-system';

export function routeLevers(s: GameState, route: PreparedRoute) {
  const source = s.network.signals.find((x) => x.id === route.signalId)!;
  const group = groupMainForGround(s.network, source);
  if (group) return [group, source];
  return [source, ...jointShuntSignals(s.network, source.id)];
}

export function heldSignalRoute(s: GameState, signal: Signal) {
  if (!signal.enabled || s.interlockingMode !== 'manual') return;
  return s.preparedRoutes.find((p) => {
    if (!p.usedBy) return false;
    if (p.signalId === signal.id) return true;
    if (trainMainForGround(s.network, signal)?.id === p.signalId) return true;
    if (!signal.groupEdges) return false;
    const source = s.network.signals.find((x) => x.id === p.signalId)!;
    return controlsGroup(signal, source);
  });
}

export function releaseSignalReason(s: GameState, route: PreparedRoute) {
  if (s.interlockingMode !== 'manual') return null;
  const pulled = routeLevers(s, route).find((sig) => sig.enabled);
  return pulled
    ? `Zuerst Signal ${signalName(s.network, pulled.id)} auf Halt stellen.`
    : null;
}
