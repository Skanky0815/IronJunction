import type { GameState, Network, Signal } from '../shared/types';
import type { RouteOption } from './detected-routes';

export type Hp = 1 | 2;

function variableSignal(signal: Signal) {
  return (
    signal.kind === 'semaphore' &&
    !signal.blockPost &&
    !signal.groupEdges &&
    signal.arms !== 1
  );
}

export function routeHp(
  network: Network,
  signal: Signal,
  points: RouteOption['points'],
): Hp {
  if (!variableSignal(signal)) return 1;
  const box = network.interlockings.find(
    (b) => b.id === signal.interlockingId,
  )!;
  return points.some(
    (p) =>
      box.switchIds.includes(p.switchId) &&
      network.switches.find((sw) => sw.id === p.switchId)!.branches[1] ===
        p.branch,
  )
    ? 2
    : 1;
}

export function doubleSignals(network: Network, routes: RouteOption[]) {
  const first = new Map<string, Hp>();
  const paired = new Set<string>();
  for (const route of routes) {
    const signal = network.signals.find((sig) => sig.id === route.signalId)!;
    if (!variableSignal(signal)) continue;
    const hp = routeHp(network, signal, route.points);
    if (first.has(signal.id) && first.get(signal.id) !== hp)
      paired.add(signal.id);
    first.set(signal.id, hp);
  }
  return paired;
}

export function leverHp(s: GameState, signal: Signal) {
  const prepared = s.preparedRoutes.find((p) => p.signalId === signal.id);
  const route =
    prepared?.reservation ??
    s.reservations.find((r) => r.signals.some((a) => a.signalId === signal.id));
  return route && routeHp(s.network, signal, route.switches);
}

export function hpLockReason(s: GameState, signal: Signal, hp: Hp) {
  const needed = leverHp(s, signal);
  if (!needed)
    return s.interlockingMode === 'automatic' && hp === 1
      ? null
      : 'Zuerst Fahrstraße sperren';
  if (needed === hp) return null;
  const label = signal.id + (needed === 2 ? '(2)' : '');
  return `Für diese Fahrstraße Hebel ${label} bedienen`;
}
