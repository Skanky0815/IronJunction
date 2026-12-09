import { describe, expect, it } from 'vitest';
import {
  endWallWithOpening,
  sideWallWithOpening,
  glazed,
  WAGON_GLASS_ALPHA,
} from '../../src/rendering/wagon-glass';
import { box } from '../../src/rendering/platform-primitives';

const wall = {
  at: 0,
  depth: 0.05,
  from: -1,
  to: 1,
  bottom: 1,
  top: 3,
  color: 0x445544,
};
const area = (parts: ReturnType<typeof endWallWithOpening>) =>
  parts.reduce((sum, p) => sum + p.size.y * p.size.z, 0);

describe('Wagenwände mit Fensteröffnung', () => {
  it('lässt genau die Öffnung frei', () => {
    const opening = { from: -0.3, to: 0.3, bottom: 2, top: 2.6 };
    const parts = endWallWithOpening(wall, opening);
    expect(area(parts)).toBeCloseTo(4 - 0.36);
    for (const p of parts) {
      const inside =
        p.from.y < opening.to &&
        p.from.y + p.size.y > opening.from &&
        p.from.z < opening.top &&
        p.from.z + p.size.z > opening.bottom;
      expect(inside).toBe(false);
    }
  });

  it('teilt eine Wand mit mehreren Fenstern ohne Lücken', () => {
    const openings = [0.4, -0.6].map((y) => ({
      from: y,
      to: y + 0.3,
      bottom: 2,
      top: 2.5,
    }));
    const parts = sideWallWithOpening(wall, openings);
    const covered = parts.reduce((sum, p) => sum + p.size.x * p.size.z, 0);
    expect(covered).toBeCloseTo(4 - 2 * 0.15);
  });

  it('ohne Öffnung bleibt die Wand ein Körper', () => {
    expect(endWallWithOpening(wall, [])).toHaveLength(1);
  });

  it('verglast mit gemeinsamer Deckkraft', () => {
    expect(glazed(box(0, 0, 0, 1, 1, 1, 0)).alpha).toBe(WAGON_GLASS_ALPHA);
  });
});
