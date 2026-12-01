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
const BAND_OFFSET = 2.4; // m beside the track axis, on the signal side
const BAND_GAP = 1.2; // m kept free at block limits so markers stay visible

// Draws the signal-derived blocks as coloured bands beside the track (on the
// side of the protecting signal) and a marker across the track at every stop
// signal. Main signals limit blocks; ground signals only limit shunting.
export function drawBlocks(
  g: Graphics,
  s: GameState,
  blocks: TrackBlock[],
  scale: number,
) {
  const states = blockStates(s, blocks);
  for (const block of blocks) {
    const color = BLOCK_COLORS[states.get(block.id) ?? 'free'];
    for (const r of block.ranges) {
      const geometry = s.network.edges[r.edgeId].geometry,
        atLimit = (d: number) =>
          s.network.signals.some(
            (sig) =>
              sig.kind === 'semaphore' &&
              sig.position.edgeId === r.edgeId &&
              Math.abs(sig.position.distance - d) < 1e-6,
          );
      const low = r.low + (atLimit(r.low) ? BAND_GAP : 0),
        high = r.high - (atLimit(r.high) ? BAND_GAP : 0);
      if (high <= low) continue;
      const offset = BAND_OFFSET * r.direction,
        first = offsetSample(geometry, low, offset);
      g.moveTo(first.x, first.y);
      for (let d = low + 3; d < high; d += 3) {
        const p = offsetSample(geometry, d, offset);
        g.lineTo(p.x, p.y);
      }
      const last = offsetSample(geometry, high, offset);
      g.lineTo(last.x, last.y).stroke({
        color,
        width: Math.max(0.9, 2.2 / scale),
        alpha: 0.85,
        cap: 'round',
      });
    }
  }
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
