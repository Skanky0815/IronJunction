import type { Network } from '../../shared/types';
import type { CatalogRoute } from './route-switch-model';

export type RoutePair = { forward: CatalogRoute; backward?: CatalogRoute };

function reversedPath(a: CatalogRoute, b: CatalogRoute) {
  const reversed = [...b.path].reverse();
  const shorter = a.path.length <= reversed.length ? a.path : reversed;
  const longer = a.path.length <= reversed.length ? reversed : a.path;
  if (longer.length - shorter.length > 1) return false;
  return [0, longer.length - shorter.length].some((offset) =>
    shorter.every(
      (leg, i) =>
        leg.edgeId === longer[i + offset].edgeId &&
        leg.direction === -longer[i + offset].direction,
    ),
  );
}

function trainRoute(network: Network, route: CatalogRoute) {
  return (
    !!route.partnerSignalId ||
    network.signals.some(
      (signal) => signal.id === route.signalId && signal.kind === 'semaphore',
    )
  );
}

export function pairRoutes(
  network: Network,
  routes: CatalogRoute[],
): RoutePair[] {
  const remaining = new Set(routes);
  const pairs: RoutePair[] = [];
  for (const forward of routes) {
    if (!remaining.delete(forward)) continue;
    const backward = [...remaining].find(
      (candidate) =>
        trainRoute(network, forward) === trainRoute(network, candidate) &&
        reversedPath(forward, candidate),
    );
    if (backward) remaining.delete(backward);
    pairs.push({ forward, backward });
  }
  return pairs;
}
