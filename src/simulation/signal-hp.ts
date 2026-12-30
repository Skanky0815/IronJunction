import { groupMainForGround } from './interlocking-system';
import type { GameState, Leg, Network, Signal } from '../shared/types';
import type { RouteOption } from './detected-routes';

export type Hp = 1 | 2;
type Points = RouteOption['points'];

function variableSignal(signal: Signal) {
  return signal.kind === 'semaphore' && !signal.blockPost && signal.arms !== 1;
}

function onward(network: Network, leg: Leg, points: Points) {
  const edge = network.edges[leg.edgeId];
  const node = leg.direction === 1 ? edge.to : edge.from;
  const sw = network.switches.find((x) => x.nodeId === node);
  const lie = sw && points.find((p) => p.switchId === sw.id)?.branch;
  if (sw && (!lie || (leg.edgeId !== sw.stem && leg.edgeId !== lie)))
    return null;
  const next = Object.values(network.edges).find((e) => {
    if (e.id === leg.edgeId || (e.from !== node && e.to !== node)) return false;
    return !sw || e.id === (leg.edgeId === sw.stem ? lie : sw.stem);
  });
  if (!next) return null;
  const direction: Leg['direction'] = next.from === node ? 1 : -1;
  return {
    leg: { edgeId: next.id, direction },
    diverging: !!sw && lie === sw.branches[1],
  };
}

function mainAhead(network: Network, leg: Leg) {
  return network.signals.some(
    (sig) =>
      sig.kind === 'semaphore' &&
      sig.position.edgeId === leg.edgeId &&
      sig.position.direction === leg.direction,
  );
}

function divergesBefore(network: Network, signal: Signal, points: Points) {
  const { edgeId, direction } = signal.position;
  let leg: Leg = { edgeId, direction: direction === 1 ? -1 : 1 };
  const seen = new Set<string>();
  while (!signal.groupEdges?.includes(leg.edgeId) && !seen.has(leg.edgeId)) {
    seen.add(leg.edgeId);
    const step = onward(network, leg, points);
    if (!step) return false;
    if (step.diverging) return true;
    leg = step.leg;
  }
  return false;
}

export function routeHp(network: Network, signal: Signal, points: Points): Hp {
  if (!variableSignal(signal)) return 1;
  if (signal.groupEdges && divergesBefore(network, signal, points)) return 2;
  const { edgeId, direction } = signal.position;
  const seen = new Set([edgeId]);
  let step = onward(network, { edgeId, direction }, points);
  while (step && !seen.has(step.leg.edgeId)) {
    if (step.diverging) return 2;
    if (mainAhead(network, step.leg)) return 1;
    seen.add(step.leg.edgeId);
    step = onward(network, step.leg, points);
  }
  return 1;
}

function routeMain(network: Network, signalId: string) {
  const signal = network.signals.find((sig) => sig.id === signalId)!;
  return groupMainForGround(network, signal) ?? signal;
}

export function doubleSignals(network: Network, routes: RouteOption[]) {
  const first = new Map<string, Hp>();
  const paired = new Set<string>();
  for (const route of routes) {
    const signal = routeMain(network, route.signalId);
    if (!variableSignal(signal)) continue;
    if (signal.id !== route.signalId && route.partnerSignalId !== signal.id)
      continue;
    const hp = routeHp(network, signal, route.points);
    if (first.has(signal.id) && first.get(signal.id) !== hp)
      paired.add(signal.id);
    first.set(signal.id, hp);
  }
  return paired;
}

export function leverHp(s: GameState, signal: Signal) {
  const prepared = s.preparedRoutes.find(
    (p) => routeMain(s.network, p.signalId).id === signal.id,
  );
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
