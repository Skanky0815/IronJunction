import type { Leg, Network, TrackPosition } from '../shared/types';
import { routeTo, transitions } from './track';

export type RouteOption = { legs: Leg[]; distance: number };

type Candidate = { legs: Leg[]; cost: number };

const MAX_OPTIONS = 8;
const MAX_EXPANSIONS = 4000;

function remaining(network: Network, start: TrackPosition) {
  return start.direction === 1
    ? network.edges[start.edgeId].geometry.length - start.distance
    : start.distance;
}

function arrival(network: Network, c: Candidate, distance: number) {
  const leg = c.legs.at(-1)!;
  const length = network.edges[leg.edgeId].geometry.length;
  return c.cost + (leg.direction === 1 ? distance : length - distance);
}

function expand(network: Network, c: Candidate) {
  const leg = c.legs.at(-1)!;
  const length = network.edges[leg.edgeId].geometry.length;
  return transitions(network, leg, true)
    .filter((next) => !c.legs.some((l) => l.edgeId === next.edgeId))
    .map((next) => ({ legs: [...c.legs, next], cost: c.cost + length }));
}

function seed(network: Network, start: TrackPosition): Candidate[] {
  const first = { edgeId: start.edgeId, direction: start.direction };
  return transitions(network, first, true).map((leg) => ({
    legs: [first, leg],
    cost: remaining(network, start),
  }));
}

export function routeOptions(
  network: Network,
  start: TrackPosition,
  edgeId: string,
  distance: number,
): RouteOption[] {
  const direct = routeTo(network, start, edgeId, distance, true);
  if (!direct) return [];
  if (start.edgeId === edgeId && direct.legs.length === 1) return [direct];
  const found: RouteOption[] = [];
  const queue = seed(network, start);
  for (let n = 0; n < MAX_EXPANSIONS && queue.length; n++) {
    queue.sort((a, b) => a.cost - b.cost);
    const item = queue.shift()!;
    if (item.legs.at(-1)!.edgeId === edgeId) {
      found.push({
        legs: item.legs,
        distance: arrival(network, item, distance),
      });
      if (found.length >= MAX_OPTIONS) break;
      continue;
    }
    queue.push(...expand(network, item));
  }
  return found.length ? found : [direct];
}
