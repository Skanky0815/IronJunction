import { g3Finish } from '../../src/rendering/g3-livery';
import { expect, it } from 'vitest';
import { placedG3MovingParts } from '../../src/rendering/g3-animation';
import { placedG81MovingParts } from '../../src/rendering/g81-moving-parts';
import { elFinish } from '../../src/rendering/elsass-freight';
import { cityNumber } from '../../src/shared/t11-geometry';

it.each([
  ['g3:allan', 'elsass'],
  ['g3:allan', 'mecklenburg'],
  ['g81:heusinger', 'elsass'],
] as const)(
  'bewegt %s in %s beidseitig ohne Bauteilwechsel',
  (gear, region) => {
    const parts = (rotation: number) =>
      gear === 'g3:allan'
        ? g3Finish(
            placedG3MovingParts(0, { rotation }, 'model', region),
            region,
          )
        : elFinish(placedG81MovingParts(0, { rotation, sand: 0 }, 'model'));
    const rest = parts(0);
    for (const angle of [1, -1]) {
      const moved = parts(angle);
      expect(moved.map((p) => [p.id, p.shapes.length])).toEqual(
        rest.map((p) => [p.id, p.shapes.length]),
      );
      for (const side of [-1, 1]) {
        const id = gear + ':' + side;
        const i = rest.findIndex((p) => p.id === id);
        expect(i).toBeGreaterThanOrEqual(0);
        expect(moved[i].shapes).not.toEqual(rest[i].shapes);
      }
    }
  },
);
it('trennt E.L.-Bestandsnummern von zusätzlichen Spielnummern', () => {
  expect(cityNumber('g3-elsass', 19, 'purchase')).toBe('G 3 · 1248');
  expect(cityNumber('g3-elsass', 19, 'service')).toBe('G 3 · 1300');
  expect(cityNumber('g81-elsass', 55, 'service')).toBe('G 8.1 · 5260');
  expect(cityNumber('g81-elsass', 56, 'purchase')).toBe('G 8.1 · 6000');
});
it('trennt die acht mecklenburgischen G 3 von zusätzlichen Spielnummern', () => {
  expect(cityNumber('g3-mecklenburg', 4, 'service')).toBe('G 3 · 357');
  expect(cityNumber('g3-mecklenburg', 5, 'purchase')).toBe('G 3 · 1350');
});
