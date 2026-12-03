import { describe, expect, it } from 'vitest';
import {
  flowerBoxPart,
  flowerBoxShapes,
} from '../../src/rendering/flower-box-model';
import {
  placeAssembly,
  point,
  assemblyAnchor,
} from '../../src/rendering/modular/assembly';
import { assemblyFaces } from '../../src/rendering/modular/mesh';

describe('wiederverwendbare Blumenkästen', () => {
  it('erhält den Simsanker und endliche Geometrie bei freien Drehungen und Farbvarianten', () => {
    for (const color of ['red', 'pink', 'mixed'] as const) {
      for (const angle of [0, Math.PI, Math.PI / 6]) {
        const parts = placeAssembly(
          { id: 'flowers', parts: [{ ...flowerBoxPart(color), yaw: angle }] },
          {},
        );
        expect(assemblyAnchor(parts, 'flower-box', 'sill')).toEqual(point());
        expect(
          assemblyFaces(parts).every(
            (f) =>
              Number.isFinite(f.light) &&
              f.points.every((p) => [p.x, p.y, p.z].every(Number.isFinite)),
          ),
        ).toBe(true);
      }
    }
  });
  it('hält die lokale Form bei einem versetzten Fensteranker unverändert', () => {
    const origin = point(2, 0.2, 1.07);
    const base = flowerBoxPart('red', 1.02);
    const shifted = { ...base, shapes: flowerBoxShapes(1.02, origin) };
    const faces = (part: typeof base) =>
      assemblyFaces(placeAssembly({ id: 'flowers', parts: [part] }, {}));
    const expected = faces(base)
      .flatMap((f) => f.points)
      .map((p) => point(p.x + origin.x, p.y + origin.y, p.z + origin.z));
    const actual = faces(shifted).flatMap((f) => f.points);
    expect(actual).toHaveLength(expected.length);
    for (let i = 0; i < actual.length; i++) {
      expect(actual[i].x).toBeCloseTo(expected[i].x);
      expect(actual[i].y).toBeCloseTo(expected[i].y);
      expect(actual[i].z).toBeCloseTo(expected[i].z);
    }
  });
});
