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

function columnKey(route: CatalogRoute) {
  const edges = route.path.map((leg) => leg.edgeId);
  if (edges.includes('bwLead')) return 'yard';
  const track =
    edges.find((id) => /^g[0-4]$/.test(id)) ??
    (edges.includes('goodsShed') ? 'goodsShed' : 'industry');
  return edges.includes('ekwSlip') ? track + '-ekw' : track;
}

function rowOrder(route: CatalogRoute) {
  if (route.edgeId === 'sawLead') return 1;
  if (route.edgeId === 'mineLead') return 2;
  return 0;
}

export function routeColumns(pairs: RoutePair[]) {
  const groups = new Map<string, RoutePair[]>();
  for (const pair of pairs) {
    const key = columnKey(pair.forward);
    const group = groups.get(key) ?? [];
    group.push(pair);
    groups.set(key, group);
  }
  const columns: RoutePair[][] = [];
  for (const key of [...groups.keys()].sort()) {
    const group = groups
      .get(key)!
      .sort((a, b) => rowOrder(a.forward) - rowOrder(b.forward));
    for (let i = 0; i < group.length; i += 3)
      columns.push(group.slice(i, i + 3));
  }
  return columns;
}
