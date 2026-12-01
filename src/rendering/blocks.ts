import type { Graphics } from 'pixi.js';
import type { GameState } from '../shared/types';
import { offsetSample } from '../simulation/geometry';
import type { BlockState, TrackBlock } from '../simulation/blocks';
import { blockStates } from '../simulation/blocks';

const BLOCK_COLORS: Record<BlockState, number> = {
  free: 0x5f9a62,
  reserved: 0xe0b24f,
  occupied: 0xc8553d,
};
const BAND_OFFSET = 2.2; // m beside the track axis, on both sides
const BAND_GAP = 0.8; // m kept free at block limits so the limits stay visible

// Draws the blocks as coloured bands on both sides of the track and a marker
// across the track at every stop signal. Blocks end at main signals and at
// the fouling points of turnouts (turnout areas are blocks of their own).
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
    for (const r of block.ranges) {
      const geometry = s.network.edges[r.edgeId].geometry,
        inner = (d: number) => d > 1e-6 && d < geometry.length - 1e-6;
      const low = r.low + (inner(r.low) ? BAND_GAP : 0),
        high = r.high - (inner(r.high) ? BAND_GAP : 0);
      if (high <= low) continue;
      for (const offset of [BAND_OFFSET, -BAND_OFFSET]) {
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
    }
  }
  if (emphasis) return;
  for (const signal of s.network.signals) {
    if (signal.kind === 'distant') continue;
    const main = signal.kind === 'semaphore',
      geometry = s.network.edges[signal.position.edgeId].geometry,
      reach = main ? 3.4 : 2.4,
      a = offsetSample(
        geometry,
        signal.position.distance,
        -1.8 * signal.position.direction,
      ),
      b = offsetSample(
        geometry,
        signal.position.distance,
        reach * signal.position.direction,
      );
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
}
