import { interlockingPlan, viaLabel } from '../../shared/level-interlocking';
import type { Network } from '../../shared/types';
import type { CatalogRoute } from './route-switch-model';

export type RoutePair = {
  column: string;
  row: number;
  forward: CatalogRoute;
  backward?: CatalogRoute;
};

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
    pairs.push({ forward, backward, ...layout(network, forward) });
  }
  return pairs;
}

function layout(network: Network, route: CatalogRoute) {
  const plan = interlockingPlan(network);
  const edges = route.path.map((l) => l.edgeId);
  const separate = edges.map((id) => plan.separate?.[id]).find(Boolean);
  const index = plan.columns?.findIndex((id) => edges.includes(id)) ?? -1;
  const track = index < 0 ? 'other' : String(index).padStart(3, '0');
  const column = separate ?? track + (viaLabel(network, route.path) ?? '');
  const row = Object.keys(plan.handLimits ?? {}).indexOf(route.edgeId) + 1;
  return { column, row };
}

const MAX_ROWS = 3;

export function routeColumns(pairs: RoutePair[]) {
  const ordered = [...pairs].sort(
    (a, b) =>
      Number(a.column > b.column) - Number(a.column < b.column) ||
      a.row - b.row,
  );
  const count = Math.ceil(ordered.length / MAX_ROWS);
  const short = count * MAX_ROWS - ordered.length;
  return Array.from({ length: count }, (_, i) => {
    const from = i * MAX_ROWS - Math.max(0, i - (count - short));
    return ordered.slice(from, from + MAX_ROWS - Number(i >= count - short));
  });
}
