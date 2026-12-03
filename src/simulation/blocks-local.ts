import type { Network } from '../shared/types';
import { interlockingConfiguration } from './interlocking-system';
import { trackBlocks } from './blocks';
import type { BlockRange, TrackBlock } from './blocks';

const EPS = 1e-6;
type Position = { edgeId: string; distance: number };

function holds(range: BlockRange, p: Position) {
  return (
    range.edgeId === p.edgeId &&
    p.distance >= range.low - EPS &&
    p.distance <= range.high + EPS
  );
}

function touches(a: BlockRange, b: BlockRange) {
  return (
    a.edgeId === b.edgeId &&
    (Math.abs(a.low - b.high) < EPS || Math.abs(a.high - b.low) < EPS)
  );
}

export function interlockingBlocks(network: Network, interlockingId: string) {
  const config = interlockingConfiguration(network, interlockingId);
  if (!config) return null;
  const all = trackBlocks(network);
  const switchIds = new Set(config.switches.map((sw) => `block-${sw.id}`));
  const switchRanges = all
    .filter((block) => switchIds.has(block.id))
    .flatMap((block) => block.ranges);
  const positions = config.signals.map((sig) => sig.position);
  const local = all.filter((block: TrackBlock) =>
    block.kind === 'switch'
      ? switchIds.has(block.id)
      : block.ranges.some(
          (r) =>
            positions.some((p) => holds(r, p)) ||
            switchRanges.some((s) => touches(r, s)),
        ),
  );
  return { all, local };
}
