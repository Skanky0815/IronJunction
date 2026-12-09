import { describe, expect, it } from 'vitest';
import { DEFAULT_ELEVATION } from '../../src/rendering/modular/assembly';
import {
  BAKE_ELEVATIONS,
  bakeLevel,
  cardHeight,
  LEVEL_BLEND,
  levelShares,
  vegetationHeight,
} from '../../src/rendering/vegetation-orientation';

const DEGREE = Math.PI / 180;

describe('Baumkarten je Neigung', () => {
  it('draws every baked picture unstretched at its own elevation', () => {
    for (const bake of BAKE_ELEVATIONS)
      expect(cardHeight(bake, bake)).toBeCloseTo(1, 9);
    expect(vegetationHeight(DEFAULT_ELEVATION)).toBeCloseTo(1, 9);
  });

  it('picks the nearest baked elevation', () => {
    expect(bakeLevel(DEFAULT_ELEVATION)).toBe(0);
    expect(bakeLevel(90 * DEGREE)).toBe(0);
    expect(bakeLevel(44 * DEGREE)).toBe(1);
    expect(bakeLevel(12 * DEGREE)).toBe(3);
  });

  it('stretches far less at the flattest view than the single picture did', () => {
    const flat = 12 * DEGREE,
      single = vegetationHeight(flat),
      chosen = cardHeight(flat, BAKE_ELEVATIONS[bakeLevel(flat)]);
    expect(single).toBeGreaterThan(5);
    expect(chosen).toBeLessThan(1.8);
  });

  it('blends neighbouring levels so that every pixel shows exactly one of them', () => {
    for (let degree = 10; degree <= 90; degree += 0.5) {
      const shares = levelShares(degree * DEGREE),
        open = shares.filter(([lo, hi]) => hi > lo);
      expect(open.length).toBeGreaterThan(0);
      expect(open.length).toBeLessThanOrEqual(2);
      expect(open[0][0]).toBe(0);
      expect(open[open.length - 1][1]).toBe(1);
      if (open.length === 2) expect(open[0][1]).toBe(open[1][0]);
    }
  });

  it('changes the blend gradually instead of in one step', () => {
    const middle = (BAKE_ELEVATIONS[0] + BAKE_ELEVATIONS[1]) / 2,
      upper = (e: number) => levelShares(e)[0][1];
    expect(upper(middle)).toBeCloseTo(0.5, 6);
    expect(upper(middle + LEVEL_BLEND / 2)).toBeGreaterThan(0.6);
    for (let step = 0; step <= 10; step++) {
      const resting = levelShares(BAKE_ELEVATIONS[0] - step * 5 * DEGREE);
      expect(resting.filter(([lo, hi]) => hi > lo)).toHaveLength(1);
    }
    expect(upper(middle + LEVEL_BLEND / 2)).toBeLessThan(1);
  });
});
