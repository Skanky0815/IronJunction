import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { storeState } from '../../src/simulation/economy-state';
import { industry } from '../../src/simulation/industries';
import {
  SAWMILL_STOCK_PARTS,
  sawmillLevels,
  sawmillStockParts,
  stockLevel,
} from '../../src/rendering/sawmill-stock';
import { placedSawmillParts } from '../../src/rendering/sawmill-model';

const capacity = (
  s: ReturnType<typeof createWorld>,
  c: 'Rundholz' | 'Schnittholz',
) => industry('saw', s).stores.find((x) => x.commodity === c)!.capacity;

describe('Sichtbarer Lagerbestand am Sägewerk', () => {
  it('maps stock to five clear steps', () => {
    expect(stockLevel(0, 40)).toBe(0);
    expect(stockLevel(1, 40)).toBe(1);
    expect(stockLevel(20, 40)).toBe(2);
    expect(stockLevel(30, 40)).toBe(3);
    expect(stockLevel(40, 40)).toBe(4);
    expect(stockLevel(80, 40)).toBe(4);
  });

  it('reads only the physical store, not wagon loads or orders', () => {
    const s = createWorld();
    storeState(s, 'saw', 'Rundholz')!.amount = capacity(s, 'Rundholz');
    storeState(s, 'saw', 'Schnittholz')!.amount = 0;
    for (const v of Object.values(s.vehicles))
      if (v.kind === 'wagon') v.load = v.capacity;
    expect(sawmillLevels(s)).toEqual({ logs: 4, boards: 0 });
  });

  it('adds stacks in a fixed order as the level rises', () => {
    const n = createWorld().network;
    for (const grow of [
      (step: number) => ({ logs: step, boards: 0 }),
      (step: number) => ({ logs: 0, boards: step }),
    ]) {
      const ids = (step: number) =>
        sawmillStockParts(n, grow(step), 'sawLogs').map((p) => p.id);
      expect(ids(0)).toEqual([]);
      for (let step = 1; step <= 4; step++) {
        expect(ids(step).length).toBeGreaterThan(ids(step - 1).length);
        expect(ids(step).slice(0, ids(step - 1).length)).toEqual(ids(step - 1));
      }
    }
  });

  it('keeps the stacks out of the fixed sawmill model on the map only', () => {
    const lab = placedSawmillParts('complete').map((p) => p.id);
    expect(SAWMILL_STOCK_PARTS.every((id) => lab.includes(id))).toBe(true);
  });
});
