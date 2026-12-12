import { platformTracks } from './train-goals';
import type { Network } from '../shared/types';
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
  return cachedMoves(network, `passenger:${edgeId}:${direction}`, () => {
    const travel = travelOf(direction);
    const entry = serviceEntry(network, 'passenger', travel),
      exit = serviceExit(network, 'passenger', travel);
    return movesAlong(network, portalStart(entry), [
      { stop: stops.homeStop(network, entry), stand: true },
      {
        stop: stops.platformStop(
          network,
          direction === 'westbound' ? -1 : 1,
          edgeId,
        ),
        stand: true,
      },
      { stop: exitGoal(network, exit), stand: false },
    ]);
  });
}

export {
  freightInboundMoves,
  freightCollectMoves,
} from './freight-station-moves';
