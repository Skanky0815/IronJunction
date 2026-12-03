import type { Network, Portal, TrackPosition } from '../shared/types';
import { inward } from './portals';
import { routeTo } from './track';
import type { Stop } from './station-stops';

export type Move = { passes: string[]; stand: string[] };
export type Leg = { stop: Stop; stand: boolean };

export function portalStart(portal: Portal): TrackPosition {
  const { edgeId, distance } = portal.position;
  return { edgeId, distance, direction: inward(portal) };
}

function bestRoute(network: Network, from: TrackPosition, to: Stop) {
  const reversed = { ...from, direction: -from.direction as 1 | -1 };
  const routes = [from, reversed]
    .map((start) => routeTo(network, start, to.edgeId, to.distance, true))
    .filter((route) => route !== null);
  if (!routes.length)
    throw Error(`Kein Fahrweg von ${from.edgeId} nach ${to.edgeId}.`);
  return routes.sort((a, b) => a.distance - b.distance)[0];
}

export function movesAlong(
  network: Network,
  start: TrackPosition,
  legs: Leg[],
): Move[] {
  let at = start;
  return legs.map(({ stop, stand }) => {
    const route = bestRoute(network, at, stop);
    at = { ...stop, direction: route.legs.at(-1)!.direction };
    return {
      passes: [...new Set(route.legs.map((leg) => leg.edgeId))],
      stand: stand ? [stop.edgeId] : [],
    };
  });
}
