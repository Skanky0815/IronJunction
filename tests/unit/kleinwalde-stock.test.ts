import { expect, it } from 'vitest';
import { kleinwaldeRampStock } from '../../src/rendering/village-goods-ramp';
import { freeRamp } from '../../src/rendering/village-goods-shed';
import { storeLevel } from '../../src/rendering/stock-levels';
import { kleinwalde } from '../../src/simulation/kleinwalde';
import { storeState } from '../../src/simulation/economy-state';

it('bezieht Holz und Kohle auf die volle Lagerkapazität', () => {
  const s = kleinwalde();
  for (const [id, commodity, half] of [
    ['kwCoal', 'Kohle', 10],
    ['kwLogs', 'Rundholz', 12],
  ] as const) {
    const store = storeState(s, id, commodity)!;
    for (const step of [0, 1, 2, 3, 4]) {
      store.amount = (half * step) / 2;
      expect(storeLevel(s, id, commodity)).toBe(step);
    }
  }
});

it('behält beim Warenwechsel die eigenen Stellflächen und Stapel bei', () => {
  const ramp = freeRamp();
  const shapes = (freight: number, potatoes: number, grain: number) =>
    kleinwaldeRampStock(ramp, { freight, potatoes, grain });
  expect(shapes(0, 0, 0)).toEqual([]);
  const crates = shapes(4, 0, 0),
    brown = shapes(0, 2, 0),
    light = shapes(0, 0, 2);
  expect(crates.some((x) => x.kind === 'tube')).toBe(true);
  expect(brown.length).toBeGreaterThan(0);
  expect(light.length).toBeGreaterThan(brown.length);
  expect(shapes(4, 2, 2)).toEqual([...crates, ...brown, ...light]);
  expect(shapes(0, 0, 4)).not.toEqual(shapes(0, 4, 0));
});
