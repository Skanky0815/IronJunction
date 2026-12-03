import type { Network } from '../shared/types';
import { stationLines, type Move } from './through-routes';

type StationMoves = {
  passengerWest: Move[];
  passengerEast: Move[];
  freightInbound: Move[];
  toEast: string[];
  freightCollect: (track: string) => Move[];
};

const cache = new WeakMap<Network, StationMoves>();

function build(network: Network): StationMoves {
  const l = stationLines(network);
  const home = l.eastHead[0];
  const toEast = ['g1', 'de', 'ef', ...l.east];
  const harp = ['de', 'cd2', 'cd'];
  return {
    toEast,
    passengerWest: [
      { passes: l.east, stand: [home] },
      { passes: [...l.eastHead, 'g1'], stand: ['g1'] },
      { passes: ['g1', ...l.westHead], stand: [] },
    ],
    passengerEast: [
      { passes: l.west, stand: l.west },
      { passes: [...l.west, 'west', 'g1'], stand: ['g1'] },
      { passes: toEast, stand: [] },
    ],
    freightInbound: [
      { passes: l.east, stand: [home] },
      { passes: [...l.eastHead, 'cd2', 'cd', 'g4'], stand: ['g4'] },
      { passes: ['g4', 'ab2', 'ab', 'west'], stand: ['west'] },
      { passes: ['west', 'g1'], stand: ['g1'] },
      { passes: toEast, stand: [] },
    ],
    freightCollect: (track) => [
      { passes: [...l.east, 'ef', ...harp, track], stand: [track] },
      { passes: [track, ...harp, 'ef', ...l.east], stand: [] },
    ],
  };
}

export function stationMoves(network: Network) {
  let moves = cache.get(network);
  if (!moves) cache.set(network, (moves = build(network)));
  return moves;
}
