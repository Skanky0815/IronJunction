import type { Graphics } from './scene';
import type { GameState, Signal, TrackGeometry } from '../shared/types';
import { railPoint as offsetSample } from './track-projection';
import type { BlockState, TrackBlock } from '../simulation/blocks';
import { blockStates } from '../simulation/blocks';

const BLOCK_COLORS: Record<BlockState, number> = {
  free: 0x5f9a62,
  reserved: 0xe0b24f,
  occupied: 0xc8553d,
};
const BAND_OFFSET_METERS = 2.2;
const BAND_GAP_AT_BLOCK_LIMIT_METERS = 0.8;

type BandStyle = { color: number; scale: number; emphasis: boolean };

export function drawBlocks(
  g: Graphics,
  s: GameState,
  blocks: TrackBlock[],
  scale: number,
  emphasis = false,
) {
  const states = blockStates(s, blocks);
  for (const block of blocks) {
    const color = BLOCK_COLORS[states.get(block.id) ?? 'free'];
    for (const r of block.ranges)
      drawBlockRange(g, s.network.edges[r.edgeId].geometry, r, {
        color,
        scale,
        emphasis,
      });
  }
  if (emphasis) return;
  for (const signal of s.network.signals)
    if (signal.kind !== 'distant') drawBlockLimitMarker(g, s, signal, scale);
}

function drawBlockRange(
  g: Graphics,
  geometry: TrackGeometry,
  range: { low: number; high: number },
  style: BandStyle,
) {
  const inner = (d: number) => d > 1e-6 && d < geometry.length - 1e-6;
  const gap = BAND_GAP_AT_BLOCK_LIMIT_METERS;
  const low = range.low + (inner(range.low) ? gap : 0),
    high = range.high - (inner(range.high) ? gap : 0);
  if (high <= low) return;
  for (const offset of [BAND_OFFSET_METERS, -BAND_OFFSET_METERS])
    drawBand(g, geometry, { low, high, offset }, style);
}

function drawBand(
  g: Graphics,
  geometry: TrackGeometry,
  { low, high, offset }: { low: number; high: number; offset: number },
  { color, scale, emphasis }: BandStyle,
) {
  const first = offsetSample(geometry, low, offset);
  g.moveTo(first.x, first.y);
  for (let d = low + 3; d < high; d += 3) {
    const p = offsetSample(geometry, d, offset);
    g.lineTo(p.x, p.y);
  }
  const last = offsetSample(geometry, high, offset);
  g.lineTo(last.x, last.y).stroke({
    color,
    width: Math.max(emphasis ? 1.2 : 0.6, (emphasis ? 4 : 1.8) / scale),
    alpha: emphasis ? 1 : 0.85,
    cap: 'round',
  });
}

function drawBlockLimitMarker(
  g: Graphics,
  s: GameState,
  signal: Signal,
  scale: number,
) {
  const main = signal.kind === 'semaphore',
    geometry = s.network.edges[signal.position.edgeId].geometry,
    reach = main ? 3.4 : 2.4,
    { distance, direction } = signal.position,
    a = offsetSample(geometry, distance, -1.8 * direction),
    b = offsetSample(geometry, distance, reach * direction);
  g.moveTo(a.x, a.y)
    .lineTo(b.x, b.y)
    .stroke({
      color: 0x2d332c,
      width: Math.max(main ? 1 : 0.6, (main ? 3.2 : 2) / scale),
    });
  g.moveTo(a.x, a.y)
    .lineTo(b.x, b.y)
    .stroke({
      color: main ? 0xf4f0dc : 0xd9d4bd,
      width: Math.max(main ? 0.5 : 0.3, (main ? 1.6 : 1) / scale),
    });
}
