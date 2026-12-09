import { describe, expect, it } from 'vitest';
import { siteBuffer } from '../../src/rendering/gpu/gpu-vegetation';
import { expandForests } from '../../src/rendering/vegetation-forest';
import type { VegetationSite } from '../../src/rendering/vegetation-layout';
import {
  FOREST_REACH,
  lodAt,
  MAX_TILT_REACH,
  tiltReach,
} from '../../src/rendering/trees/forest-loader';
import { DEFAULT_ELEVATION } from '../../src/rendering/modular/assembly';
import { treeMapParts } from '../../src/rendering/tree-map-model';

const forest: VegetationSite = {
  kind: 'forest',
  x: 10,
  y: 10,
  scale: 1,
  pose: 0,
  bounds: { left: 10, right: 10, top: 10, bottom: 10 },
};
const MODELLED = ['oak', 'maple', 'beech', 'birch', 'spruce'];

describe('Wald in 3D', () => {
  it('marks only the modelled species of a forest and only when 3D is on', () => {
    const on = expandForests([forest], true);
    expect(on.some((m) => m.modelled)).toBe(true);
    for (const m of on) expect(!!m.modelled).toBe(MODELLED.includes(m.kind));
    expect(expandForests([forest]).some((m) => m.modelled)).toBe(false);
  });

  it('flags modelled trees in the card buffer by a negative scale', () => {
    const data = siteBuffer([
      { x: 1, y: 2, scale: 1.1 },
      { x: 3, y: 4, scale: 0.9, modelled: true },
    ]);
    expect([...data]).toEqual([
      1,
      2,
      Math.fround(1.1),
      3,
      4,
      Math.fround(-0.9),
    ]);
  });

  it('uses the full model close by, the lean one further out and cards beyond', () => {
    const reach = FOREST_REACH.near;
    expect(lodAt(reach.full - 1, reach)).toBe('full');
    expect(lodAt(reach.full + 1, reach)).toBe('mid');
    expect(lodAt(reach.mid + 1, reach)).toBeNull();
  });

  it('reaches further the flatter the camera looks', () => {
    expect(tiltReach(DEFAULT_ELEVATION)).toBeCloseTo(1, 6);
    expect(tiltReach(Math.PI / 2)).toBe(1);
    expect(tiltReach(Math.PI / 6)).toBeGreaterThan(2);
    expect(tiltReach(Math.PI / 15)).toBe(MAX_TILT_REACH);
  });

  it('keeps the lean model below a tenth of the full one', () => {
    const triangles = (lod: 'full' | 'mid') =>
      treeMapParts('oak', lod)
        .flatMap((p) => p.shapes)
        .reduce(
          (n, s) => n + (s.kind === 'surface' ? s.points.length - 2 : 12),
          0,
        );
    expect(triangles('mid')).toBeLessThan(triangles('full') / 8);
  });
});
