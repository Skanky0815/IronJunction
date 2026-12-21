import { platformTracks } from './train-goals';
import type { Network, Portal } from '../shared/types';
import { exitGoal, travelOf } from './portals';
import { serviceEntry, serviceExit } from './service-portals';
import { movesAlong, portalStart } from './station-routes';
import type { Move } from './station-routes';
import * as stops from './station-stops';

type Direction = 'westbound' | 'eastbound';
const cache = new WeakMap<Network, Map<string, Move[]>>();

export function cachedMoves(
  network: Network,
  key: string,
  build: () => Move[],
) {
  let moves = cache.get(network);
  if (!moves) cache.set(network, (moves = new Map()));
  let entry = moves.get(key);
  if (!entry) moves.set(key, (entry = build()));
  return entry;
}

export function passengerMoves(
  network: Network,
  direction: Direction,
  edgeId = platformTracks(network, direction === 'westbound' ? -1 : 1)[0],
) {
  const travel = travelOf(direction);
  return plannedMoves(
    network,
    serviceEntry(network, 'passenger', travel),
    serviceExit(network, 'passenger', travel),
    [
      {
        stop: stops.platformStop(
          network,
          direction === 'westbound' ? -1 : 1,
          edgeId,
        ),
        stand: true,
      },
    ],
  );
}
export function plannedMoves(
  network: Network,
  entry: Portal,
  exit: Portal,
  middle: import('./station-routes').Leg[],
) {
  const key = JSON.stringify([entry.id, exit.id, middle]);
  return cachedMoves(network, key, () =>
    movesAlong(network, portalStart(entry), [
      { stop: stops.homeStop(network, entry), stand: true },
      ...middle,
      { stop: exitGoal(network, exit), stand: false },
    ]),
  );
}

export {
  freightInboundMoves,
  freightCollectMoves,
} from './freight-station-moves';
