import { describe, expect, it } from 'vitest';
import { placedWorkerHouseParts } from '../../src/rendering/worker-house-model';
import { WORKER_HOUSE_VARIANTS } from '../../src/rendering/worker-house-layout';
import type { WorkerHouseVariant } from '../../src/rendering/worker-house-layout';
import {
  assemblyAnchor,
  point,
  transform,
} from '../../src/rendering/modular/assembly';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import { estateOpenings } from '../../src/rendering/worker-estate-layout';

describe('worker house assemblies', () => {
  it.each(Object.keys(WORKER_HOUSE_VARIANTS) as WorkerHouseVariant[])(
    '%s has complete parents and finite geometry',
    (variant) => {
      const parts = placedWorkerHouseParts(variant);
      expect(new Set(parts.map((p) => p.id)).size).toBe(parts.length);
      for (const f of assemblyFaces(parts)) {
        expect(
          [
            ...Object.values(f.normal),
            ...f.points.flatMap(Object.values),
          ].every(Number.isFinite),
        ).toBe(true);
      }
    },
  );
  it.each(['farm', 'croft'] as const)(
    'keeps the entrance of %s on its front wall when turned',
    (variant) => {
      const base = placedWorkerHouseParts(variant);
      const origin = point(12, -5);
      const turned = placedWorkerHouseParts(variant, Math.PI, origin);
      const door = assemblyAnchor(base, 'house', 'entrance')!;
      expect(door.y).toBe(3.6);
      expect(assemblyAnchor(turned, 'house', 'entrance')).toEqual(
        transform(door, origin, Math.PI),
      );
      expect(!!assemblyAnchor(base, 'house:gate', 'threshold')).toBe(
        variant === 'farm',
      );
    },
  );
  it('rotates all anchors rigidly with the complete property', () => {
    const base = placedWorkerHouseParts('estate');
    const moved = placedWorkerHouseParts('estate', Math.PI / 2, point(50, -20));
    for (const p of base)
      for (const key of Object.keys(p.anchors ?? {})) {
        const a = assemblyAnchor(base, p.id, key)!;
        const b = assemblyAnchor(moved, p.id, key)!;
        const expected = transform(a, point(50, -20), Math.PI / 2);
        expect(b.x).toBeCloseTo(expected.x);
        expect(b.y).toBeCloseTo(expected.y);
        expect(b.z).toBeCloseTo(expected.z);
      }
  });
  it('aligns the full-width gardens and paths with both rear doors', () => {
    const parts = placedWorkerHouseParts('estate');
    const west = assemblyAnchor(parts, 'garden:0', 'east')!;
    const east = assemblyAnchor(parts, 'garden:1', 'west')!;
    expect(west.x).toBeCloseTo(-9.5);
    expect(east.x).toBeCloseTo(9.5);
    for (const [i, x] of [-4.35, 4.35].entries())
      expect(assemblyAnchor(parts, `garden:${i}`, 'gate')!.x).toBeCloseTo(x);
    for (const front of [true, false]) {
      const openings = estateOpenings(front);
      expect(openings.filter((o) => o.door)).toHaveLength(2);
      expect(openings.filter((o) => o.z === 4.65)).toHaveLength(6);
    }
  });
});
