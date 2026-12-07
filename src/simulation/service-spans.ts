import type { Network } from '../shared/types';
import { coalCraneSites } from './coal-sites';
import type { PullOutSpan } from './pull-out-zones';
import { waterCraneSites } from './water-cranes';
import { workshopSpan } from './workshop-goal';

const STAND = 8;

function merge(spans: PullOutSpan[]) {
  const sorted = [...spans].sort((a, b) =>
    a.edgeId === b.edgeId ? a.low - b.low : a.edgeId < b.edgeId ? -1 : 1,
  );
  const out: PullOutSpan[] = [];
  for (const span of sorted) {
    const last = out.at(-1);
    if (last?.edgeId === span.edgeId && span.low <= last.high)
      last.high = Math.max(last.high, span.high);
    else out.push({ ...span });
  }
  return out;
}

export function serviceSpans(network: Network): PullOutSpan[] {
  const stands = [...waterCraneSites(network), ...coalCraneSites(network)].map(
    (site) => ({
      edgeId: site.edgeId,
      low: Math.max(0, site.distance - STAND),
      high: Math.min(
        network.edges[site.edgeId].geometry.length,
        site.distance + STAND,
      ),
    }),
  );
  const workshop = workshopSpan(network);
  return merge(workshop ? [...stands, workshop] : stands);
}
