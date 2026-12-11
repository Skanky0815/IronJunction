import type { Network } from '../shared/types';
import { pullOutZones } from './pull-out-zones';
import { serviceExit } from './service-portals';
import { exitGoal } from './portals';
import { clearBeyondSignal } from './station-stops';
import { routeTo } from './track';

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

export function pullOutStop(network: Network, end: End, length: number) {
  return clearBeyondSignal(network, pullOutSignalAt(network, end), length);
}
