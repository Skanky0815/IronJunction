import { describe, expect, it } from 'vitest';
import { assemblyFaces, litColor } from '../../src/rendering/modular/mesh';
import { paintedLight } from '../../src/rendering/modular/painted-finish';
import { coalBunkerParts } from '../../src/rendering/coal-bunker-model';
import { coalTimeline } from '../../src/rendering/coal-bunker-state';
import { point, transform } from '../../src/rendering/modular/assembly';

describe('building surface lighting', () => {
  it('saturates bright color channels without overflowing into adjacent channels', () => {
    expect(litColor(0xffffff, 1.05)).toBe(0xffffff);
    expect(litColor(0xff0020, 1.1)).toBe(0xff0023);
    expect(litColor(0xffffff, -0.1)).toBe(0);
    expect(litColor(0x804020, 0.5)).toBe(0x402010);
  });

  it('keeps world lighting fixed while the structure rotates', () => {
    const parts = coalBunkerParts(coalTimeline(null, null, 1), 1);
    for (const angle of [0, Math.PI / 4, Math.PI, Math.PI * 1.5]) {
      const rotated = parts.map((p) => ({
        ...p,
        position: transform(p.position, point(), angle),
        angle: p.angle + angle,
      }));
      const faces = assemblyFaces(rotated);
      const tops = faces.filter((f) => f.normal.z > 0.99);
      const fronts = faces.filter(
        (f) => f.normal.y > 0.7 && Math.abs(f.normal.z) < 0.01,
      );
      expect(tops.length).toBeGreaterThan(0);
      expect(fronts.length).toBeGreaterThan(0);
      expect(Math.min(...tops.map(paintedLight))).toBeGreaterThan(
        Math.max(...fronts.map(paintedLight)),
      );
      for (const face of faces) {
        expect(paintedLight(face)).toBeGreaterThanOrEqual(0.58);
        expect(paintedLight(face)).toBeLessThanOrEqual(1);
      }
    }
  });
});
