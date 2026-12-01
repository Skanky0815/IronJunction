import type { GameState, Network, RouteReservation } from '../shared/types';
import { occupancy } from './track';

import {
  BLOCK_EPS as EPS,
  buildBlocks,
  type TrackBlock,
} from './blocks-layout';

export {
  blockLimitSignal,
  type BlockRange,
  type TrackBlock,
} from './blocks-layout';
export type BlockState = 'free' | 'reserved' | 'occupied';

const cache = new WeakMap<Network, { key: string; blocks: TrackBlock[] }>();
export function trackBlocks(network: Network): TrackBlock[] {
  const key = JSON.stringify([
    Object.keys(network.edges),
    network.switches.map((sw) => sw.id),
    network.signals.map((sig) => [sig.id, sig.kind, sig.position]),
  ]);
  const cached = cache.get(network);
  if (cached?.key === key) return cached.blocks;
  const blocks = buildBlocks(network);
  cache.set(network, { key, blocks });
  return blocks;
}
export function blockTouches(
  block: TrackBlock,
  part: { edgeId: string; low: number; high: number },
) {
  return block.ranges.some(
    (r) =>
      part.edgeId === r.edgeId &&
      Math.min(r.high, part.high) - Math.max(r.low, part.low) > EPS,
  );
}
export function blockAt(network: Network, edgeId: string, distance: number) {
  return trackBlocks(network).find(
    (block) =>
      block.kind === 'track' &&
      block.ranges.some(
        (r) =>
          r.edgeId === edgeId &&
          distance >= r.low - EPS &&
          distance <= r.high + EPS,
      ),
  );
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
      parts.some((o) => blockTouches(block, o))
        ? 'occupied'
        : sections.some((x) => blockTouches(block, x))
          ? 'reserved'
          : 'free',
    ]),
  );
}
export function blockState(s: GameState, block: TrackBlock): BlockState {
  return blockStates(s, [block]).get(block.id)!;
}
export function trainRouteObstruction(
  s: GameState,
  r: Pick<RouteReservation, 'consistId' | 'sections'>,
): TrackBlock | null {
  const parts = occupancy(s),
    own = parts.filter((o) => o.consistId === r.consistId),
    others = parts.filter((o) => o.consistId !== r.consistId);
  for (const block of trackBlocks(s.network)) {
    if (!r.sections.some((section) => blockTouches(block, section))) continue;
    if (own.some((o) => blockTouches(block, o))) continue;
    if (others.some((o) => blockTouches(block, o))) return block;
  }
  return null;
}
export type BlockReport = {
  block: TrackBlock;
  state: BlockState;
  occupants: string[];
  routes: RouteReservation[];
};
export function blockReports(s: GameState, blocks = trackBlocks(s.network)) {
  const parts = occupancy(s),
    routes = [...s.reservations, ...s.preparedRoutes.map((p) => p.reservation)];
  return blocks.map((block): BlockReport => {
    const occupants = [
      ...new Set(
        parts.filter((o) => blockTouches(block, o)).map((o) => o.consistId),
      ),
    ];
    const reserving = routes.filter((r) =>
      r.sections.some((section) => blockTouches(block, section)),
    );
    return {
      block,
      state: occupants.length
        ? 'occupied'
        : reserving.length
          ? 'reserved'
          : 'free',
      occupants,
      routes: reserving,
    };
  });
}
