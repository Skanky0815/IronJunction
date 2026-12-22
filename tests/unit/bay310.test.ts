import {
  bay310LoadKeys,
  bay310Styles,
} from '../../src/shared/flat-wagon-variants';
import { bay310Wagon } from '../../src/test-levels/levels/bay310';
import { flatWagonLoad } from '../../src/rendering/flat-wagon-vehicle';
import { wagonClasses } from '../../src/simulation/wagon-classes';
import { expect, it } from 'vitest';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import {
  flatWagonAnchors,
  placedFlatWagon,
} from '../../src/rendering/flat-wagon-model';
import { assemblyFaces } from '../../src/rendering/modular/mesh';

it.each([
  ['bay310', 1.1],
  ['bay310-high', 1.35],
] as const)('keeps the dimensions and pivots of %s', (variant, height) => {
  const a = flatWagonAnchors(variant);
  expect(a['buffer:1:1'].x - a['buffer:-1:1'].x).toBeCloseTo(8.224);
  expect(a['axle:1'].x - a['axle:-1'].x).toBeCloseTo(3.65);
  const closed = placedFlatWagon(variant, 'empty');
  const open = placedFlatWagon(variant, 'empty', 0, 1);
  const side = closed.filter((p) => p.id.startsWith('flat:bay310:side:'));
  const z = assemblyFaces(side).flatMap((f) => f.points.map((p) => p.z));
  expect(Math.max(...z)).toBeCloseTo(1.202 + height + 0.015);
  for (const d of [-1, 1])
    for (const e of [-1, 1]) {
      const id = 'flat:bay310:door:' + d + ':' + e;
      const hinge = assemblyAnchor(closed, id, 'hinge')!;
      expect(hinge.x).toBeCloseTo(e * 0.595);
      expect(assemblyAnchor(open, id, 'hinge')).toEqual(hinge);
      expect(assemblyAnchor(open, id, 'handle')!.y * d).toBeGreaterThan(1.8);
    }
});

for (const { key, variant } of bay310Styles) {
  it('matches the Omk cargo selection for ' + key, () => {
    const goods = (id: string) =>
      wagonClasses
        .find((c) => c.key === id)!
        .goods!.map((g) => g.commodity)
        .sort();
    expect(goods(key)).toEqual(goods('omk'));
  });
  it.each(bay310LoadKeys)(key + ' keeps %s inside the body', (bulk) => {
    const wagon = bay310Wagon(key === 'bay310hoch', bulk);
    expect(wagon.load).toBeLessThanOrEqual(12.5);
    expect(flatWagonLoad({ ...wagon, load: 0 })).toBe('empty');
    const heights = [0.5, 1].map((fill) => {
      const load = flatWagonLoad({ ...wagon, load: wagon.load * fill });
      expect(load).toEqual({ bulk, fill });
      const parts = placedFlatWagon(variant, load).filter((p) =>
        p.id.startsWith('flat:cargo:'),
      );
      const points = assemblyFaces(parts).flatMap((f) => f.points);
      expect(points.length).toBeGreaterThan(0);
      expect(Math.max(...points.map((p) => Math.abs(p.x)))).toBeLessThanOrEqual(
        3.455,
      );
      expect(Math.max(...points.map((p) => Math.abs(p.y)))).toBeLessThanOrEqual(
        1.195,
      );
      return Math.max(...points.map((p) => p.z));
    });
    expect(heights[0]).toBeLessThan(heights[1]);
    expect(heights[1]).toBeLessThan(2.9);
  });
}
it.each([-1, 1])(
  'opens only the doors facing the unloading site %i',
  (side) => {
    const parts = placedFlatWagon('bay310', 'empty', 0, 1, side);
    for (const d of [-1, 1])
      for (const e of [-1, 1]) {
        const handle = assemblyAnchor(
          parts,
          'flat:bay310:door:' + d + ':' + e,
          'handle',
        )!;
        expect(handle.y * d > 1.8).toBe(d === side);
      }
  },
);
