import type { Network } from '../shared/types';
import { pullOutZones } from './pull-out-zones';
import { serviceExit } from './service-portals';
import { exitGoal } from './portals';
import { clearBeyondSignal, CLEAR_GAP } from './station-stops';
import { locate, routeTo } from './track';

type End = 'west' | 'east';
const cache = new WeakMap<Network, Partial<Record<End, string>>>();

function nearestPullOut(network: Network, end: End) {
  const goal = exitGoal(network, serviceExit(network, 'freight', end));
  const ranked = pullOutZones(network).flatMap((zone) => {
    const signal = network.signals.find((sig) => sig.id === zone.signalId)!;
    const outward = {
      ...signal.position,
      direction: -signal.position.direction as 1 | -1,
    };
    const route = routeTo(network, outward, goal.edgeId, goal.distance, true);
    return route ? [{ id: zone.signalId, distance: route.distance }] : [];
  });
  ranked.sort((a, b) => a.distance - b.distance);
  if (!ranked.length)
    throw Error(`Kein Ausziehgleis am ${end === 'west' ? 'West' : 'Ost'}kopf.`);
  return ranked[0].id;
}

export function pullOutSignalAt(network: Network, end: End) {
  const known = cache.get(network) ?? {};
  known[end] ??= nearestPullOut(network, end);
  cache.set(network, known);
  return known[end];
}

function exitForSignal(network: Network, signalId: string) {
  const end = (['east', 'west'] as const).find(
    (side) => pullOutSignalAt(network, side) === signalId,
  );
  if (!end) throw Error('Keine passende Ausfahrt zum Ausziehen.');
  return exitGoal(network, serviceExit(network, 'freight', end));
}

export function pullOutTarget(
  network: Network,
  signalId: string,
  length: number,
) {
  const stop = clearBeyondSignal(network, signalId, length);
  if (
    stop.distance >= 0 &&
    stop.distance <= network.edges[stop.edgeId].geometry.length
  )
    return stop;
  const signal = network.signals.find((sig) => sig.id === signalId)!;
  const start = {
    ...signal.position,
    direction: -signal.position.direction as 1 | -1,
  };
  const goal = exitForSignal(network, signalId);
  const route = routeTo(network, start, goal.edgeId, goal.distance, true);
  const run = length + CLEAR_GAP;
  if (!route || route.distance < run)
    throw Error('Verband zu lang zum Ausziehen.');
  const offset =
    start.direction === 1
      ? start.distance
      : network.edges[start.edgeId].geometry.length - start.distance;
  const at = locate(network, route.legs, offset + run);
  const { edgeId, distance, direction } = at;
  return { edgeId, distance, direction, ...limitAt(network, signalId, run) };
}

function limitAt(network: Network, signalId: string, run: number) {
  const zone = pullOutZones(network).find((z) => z.signalId === signalId)!;
  const available = zone.spans.reduce((sum, p) => sum + p.high - p.low, 0);
  const beyondLimit = run > available + 1e-6;
  return {
    beyondLimit,
    limitMarkerId: beyondLimit ? zone.markerId : undefined,
  };
}

export function pullOutStop(network: Network, end: End, length: number) {
  return pullOutTarget(network, pullOutSignalAt(network, end), length);
}
