import type { GameState, Leg, Network, Signal } from '../shared/types';
import { occupancy, transitions } from './track';

// Track blocks are derived from the signals placed on the track: a block is
// the stretch behind a main signal (against its travel direction) up to the
// preceding main signal of the same direction or the end of the track. New
// signals therefore create new blocks without any additional data.
export type BlockRange = {
  edgeId: string;
  low: number;
  high: number;
  direction: 1 | -1; // travel direction towards the protecting signal
};
export type TrackBlock = {
  id: string;
  signalId: string;
  ranges: BlockRange[];
};
export type BlockState = 'free' | 'reserved' | 'occupied';
const EPS = 1e-6;
const MAX_BLOCK_LENGTH = 5000;

export function blockLimitSignal(signal: Signal) {
  return signal.kind === 'semaphore';
}
export function trackBlocks(network: Network): TrackBlock[] {
  return network.signals.filter(blockLimitSignal).map((signal) => ({
    id: `block-${signal.id}`,
    signalId: signal.id,
    ranges: blockRanges(network, signal),
  }));
}
function blockRanges(network: Network, signal: Signal): BlockRange[] {
  const limits = network.signals.filter(
    (other) => other !== signal && blockLimitSignal(other),
  );
  const ranges: BlockRange[] = [];
  const visited = new Set<string>();
  // Walk against the travel direction of the signal.
  const queue: { leg: Leg; from: number; length: number }[] = [
    {
      leg: {
        edgeId: signal.position.edgeId,
        direction: signal.position.direction === 1 ? -1 : 1,
      },
      from: signal.position.distance,
      length: 0,
    },
  ];
  while (queue.length) {
    const { leg, from, length } = queue.shift()!;
    const key = `${leg.edgeId}/${leg.direction}`;
    if (visited.has(key) || length > MAX_BLOCK_LENGTH) continue;
    visited.add(key);
    const edgeLength = network.edges[leg.edgeId].geometry.length,
      travel = leg.direction === 1 ? -1 : 1;
    const end = leg.direction === 1 ? edgeLength : 0;
    const limit = limits
      .filter(
        (other) =>
          other.position.edgeId === leg.edgeId &&
          other.position.direction === travel &&
          (other.position.distance - from) * leg.direction > EPS,
      )
      .map((other) => other.position.distance)
      .sort((a, b) => (a - b) * leg.direction)[0];
    const stop = limit ?? end;
    if (Math.abs(stop - from) > EPS)
      ranges.push({
        edgeId: leg.edgeId,
        low: Math.min(from, stop),
        high: Math.max(from, stop),
        direction: travel,
      });
    if (limit !== undefined) continue;
    for (const next of transitions(network, leg, true))
      queue.push({
        leg: next,
        from:
          next.direction === 1 ? 0 : network.edges[next.edgeId].geometry.length,
        length: length + Math.abs(stop - from),
      });
  }
  return ranges;
}
function overlaps(
  range: BlockRange,
  part: { edgeId: string; low: number; high: number },
) {
  return (
    part.edgeId === range.edgeId &&
    Math.min(range.high, part.high) - Math.max(range.low, part.low) > EPS
  );
}
// The block that contains the given track end, seen in the given travel
// direction (e.g. the line block between a boundary and the home signal).
export function blockAt(
  network: Network,
  edgeId: string,
  distance: number,
  direction: 1 | -1,
) {
  return trackBlocks(network).find((block) =>
    block.ranges.some(
      (r) =>
        r.edgeId === edgeId &&
        r.direction === direction &&
        distance >= r.low - EPS &&
        distance <= r.high + EPS,
    ),
  );
}
export function blockState(s: GameState, block: TrackBlock): BlockState {
  return blockStates(s, [block]).get(block.id)!;
}
export function blockStates(s: GameState, blocks: TrackBlock[]) {
  const parts = occupancy(s),
    sections = [
      ...s.reservations.flatMap((r) => r.sections),
      ...s.preparedRoutes.flatMap((p) => p.reservation.sections),
    ];
  return new Map<string, BlockState>(
    blocks.map((block) => [
      block.id,
      parts.some((o) => block.ranges.some((r) => overlaps(r, o)))
        ? 'occupied'
        : sections.some((x) => block.ranges.some((r) => overlaps(r, x)))
          ? 'reserved'
          : 'free',
    ]),
  );
}
