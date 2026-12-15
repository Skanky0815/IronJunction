import { expect, it } from 'vitest';
import { guidePlacement } from '../../src/ui/tutorial/guide-placement';

const bounds = { left: 0, top: 0, right: 900, bottom: 700 };
const size = { width: 280, height: 110 };

it('places the text under the highlighted area when there is room', () => {
  const area = { left: 200, top: 80, right: 600, bottom: 160 };
  expect(guidePlacement(area, bounds, size)).toEqual({ left: 260, top: 170 });
});

it('keeps the card next to the inspector when the inspector is outside the map', () => {
  const area = { left: 905, top: 220, right: 1200, bottom: 400 };
  expect(guidePlacement(area, bounds, size)).toEqual({ left: 612, top: 255 });
});

it('places the text above a highlighted table near the bottom', () => {
  const area = { left: 200, top: 485, right: 600, bottom: 675 };
  expect(guidePlacement(area, bounds, size)).toEqual({ left: 260, top: 365 });
});
