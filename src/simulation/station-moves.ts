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
  edgeId = 'g0',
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

const RUN_AROUND_LENGTH = 20;

export function freightInboundMoves(network: Network) {
  return cachedMoves(network, 'freight:inbound', () => {
    const entry = serviceEntry(network, 'freight', 'west'),
      exit = serviceExit(network, 'freight', 'east');
    return movesAlong(network, portalStart(entry), [
      { stop: stops.homeStop(network, entry), stand: true },
      { stop: stops.deliveryStop(network), stand: true },
      {
        stop: stops.clearBeyondSignal(
          network,
          stops.WEST_HEAD_SIGNAL,
          RUN_AROUND_LENGTH,
        ),
        stand: true,
      },
      { stop: stops.runAroundStop(network), stand: true },
      { stop: exitGoal(network, exit), stand: false },
    ]);
  });
}

export function freightCollectMoves(network: Network, track: string) {
  return cachedMoves(network, `freight:collect:${track}`, () => {
    const entry = serviceEntry(network, 'freight', 'west'),
      exit = serviceExit(network, 'freight', 'east');
    return movesAlong(network, portalStart(entry), [
      { stop: { edgeId: track, distance: 20 }, stand: true },
      { stop: exitGoal(network, exit), stand: false },
    ]);
  });
}
