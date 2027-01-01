import { expect, it } from 'vitest';
import { levelData } from '../../src/levels/catalog';
import { stationKeys } from '../../src/shared/district';
import { startStation } from '../../src/simulation/district';
import { industryState, storeState } from '../../src/simulation/economy-state';
import { visibleStocks } from '../../src/rendering/world-view-industry-stock';
import {
  modelShare,
  displayLevels,
  STOCK_STEPS,
} from '../../src/rendering/stock-levels';
import { grabFrame } from '../../src/rendering/westhafen-grab';
import { source } from '../../src/levels/stock-displays';

it.each(stationKeys)(
  'bindet alle sichtbaren Lager an lokale Kapazitäten in %s',
  (id) => {
    const s = startStation(id, false);
    const level = levelData(id);
    const visible: DOMStringMap = {};
    for (const d of level.stockDisplays)
      if (d.building) visible[d.building] = 'complete';
    expect(new Set(level.stockDisplays.map((d) => d.id)).size).toBe(
      level.stockDisplays.length,
    );
    expect(
      visibleStocks(s, visible)
        .map((d) => d.id)
        .sort(),
    ).toEqual(level.stockDisplays.map((d) => d.id).sort());
    for (const step of [0, 1, 2, 3, 4]) {
      for (const d of level.stockDisplays)
        for (const { site, goods } of d.sources) {
          const config = level.sites.find((i) => i.id === site && !i.external)!;
          for (const commodity of goods) {
            const capacity = config.stores.find(
              (c) => c.commodity === commodity,
            )!.capacity;
            storeState(s, site, commodity)!.amount =
              (capacity * step) / STOCK_STEPS;
          }
        }
      for (const display of level.stockDisplays)
        expect(displayLevels(s, display)).toEqual(
          display.sources.map(() => step),
        );
      for (const stock of visibleStocks(s, visible)) {
        const parts = stock.parts();
        if (step) expect(parts.length, stock.id).toBeGreaterThan(0);
        if (id === 'westhafen' && !step) expect(parts).toEqual([]);
        for (const p of parts)
          expect(
            Number.isFinite(p.position.x + p.position.y + p.position.z),
          ).toBe(true);
      }
    }
  },
  30000,
);

it('trennt die Waren des Ladehofs untereinander und von den Hafenbetrieben', () => {
  const s = startStation('westhafen', false);
  const visible = { waterfrontBuilding: 'complete' };
  const get = (id: string) =>
    visibleStocks(s, visible).find((v) => v.id === id)!;
  const before = get('fish').key;
  for (const store of industryState(s, 'g4').stores) store.amount = 0;
  expect(get('yard').key).toBe('0');
  storeState(s, 'g4', 'Seefisch')!.amount = 30;
  expect(get('yardFish').key).toBe('3');
  storeState(s, 'g4', 'Kohle')!.amount = 120;
  expect(get('yardCoal').key).toBe('3');
  expect(get('yard').key).toBe('0');
  expect(get('yardFish').key).toBe('3');
  expect(get('fish').key).toBe(before);
  expect(visibleStocks(s, {})).toEqual([]);
}, 30000);

it('übernimmt geänderte Waren und Kapazitäten aus der Leveldefinition', () => {
  const s = startStation('falkenried', false);
  const level = levelData('falkenried');
  const displays = level.stockDisplays;
  try {
    level.stockDisplays = [
      {
        id: 'alternative',
        model: 'gravel',
        sources: [source('saw', 'Rundholz')],
      },
    ];
    storeState(s, 'saw', 'Rundholz')!.amount = 40;
    expect(modelShare(s, 'gravel')).toBe(0.5);
    expect(visibleStocks(s, {}).map((v) => [v.id, v.key])).toEqual([
      ['alternative', '2'],
    ]);
  } finally {
    level.stockDisplays = displays;
  }
});

it('führt alle drei Bansen der gemeinsamen Kohleverladung und lässt den leeren Greifer ruhen', () => {
  const s = startStation('westhafen', false);
  const coal = storeState(s, 'k2', 'Kohle')!;
  const piles = () =>
    visibleStocks(s, { waterfrontBuilding: 'complete' })
      .find((v) => v.id === 'coalYard')!
      .parts();
  coal.amount = 0;
  expect(piles()).toEqual([]);
  expect(grabFrame(12, 1, 0)).toEqual(grabFrame(23, 1, 0));
  expect(grabFrame(12, 1, 0).loaded).toBe(false);
  coal.amount = 45;
  const low = piles();
  coal.amount = 180;
  const high = piles();
  expect(high).toHaveLength(3);
  expect(low.map((p) => p.position)).toEqual(high.map((p) => p.position));
  expect(low[0].shapes).not.toEqual(high[0].shapes);
}, 30000);
