import { expect, it } from 'vitest';
import {
  flatWagonParts,
  placedFlatWagon,
  flatWagonAnchors,
} from '../../src/rendering/flat-wagon-model';
import { endFittings } from '../../src/rendering/goods-wagon-frame';
import { FRONT_STEP } from '../../src/shared/shunter-platforms';
import { rideStyle } from '../../src/rendering/shunter-ride';
import { sax447Wagon, sax484Wagon } from '../../src/review/sax447';

it.each(['sax349', 'sax447', 'sax484', 'seg', 'bay309', 'bay313'] as const)(
  '%s hat nur am freien Ende einen Rangiertritt',
  (family) => {
    for (const variant of [family, `${family}-cab`] as const) {
      const parts = flatWagonParts(variant);
      const anchors = flatWagonAnchors(variant);
      for (const end of [-1, 1]) {
        const deck = variant !== family && end > 0;
        const beam = parts.find((p) => p.id.endsWith(':end:' + end));
        expect(beam?.shapes).toEqual(
          endFittings(end, false, !deck, { x: 0.038, y: 1.21 }),
        );
        expect(anchors['shunter:' + end].z).toBe(
          deck ? (family === 'bay309' ? 1.202 : 1.2) : FRONT_STEP.top,
        );
      }
    }
  },
);
it('lässt den Rangierer neben dem Bremsersitz aufrecht stehen', () => {
  for (const wagon of [sax447Wagon(true), sax484Wagon(true)]) {
    expect(rideStyle(wagon, 1)).toBe('deck');
    expect(rideStyle(wagon, -1)).toBe('free');
  }
});

it.each(['sax349', 'sax349-cab'] as const)(
  'verschiebt bei %s nur die gewählte Ladetür entlang des Wagens',
  (variant) => {
    const doors = (opening: number) =>
      placedFlatWagon(variant, 'empty', Math.PI / 2, opening, 1).filter((p) =>
        p.id.startsWith('flat:349:door:'),
      );
    const closed = doors(0),
      open = doors(1);
    expect(closed).toHaveLength(2);
    expect(open[0].position).toEqual(closed[0].position);
    expect(open[1].position.y - closed[1].position.y).toBeCloseTo(-1.63);
    expect(open[1].position.x).toBeCloseTo(closed[1].position.x);
  },
);
