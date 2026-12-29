import { describe, expect, it } from 'vitest';
import type { Commodity, GameState } from '../../src/shared/types';
import { TOWNS } from '../../src/shared/towns';
import { NEED_IDS, NEEDS } from '../../src/shared/needs';
import { townSupply } from '../../src/levels/town-supply';
import { createWorld } from '../../src/simulation/world';
import { tickProduction } from '../../src/simulation/economy-production';
import {
  acceptance,
  freeCapacity,
  receive,
  storeState,
} from '../../src/simulation/economy-state';
import { openSeconds } from '../../src/simulation/night-production';
import { INDUSTRIES, siteAt } from '../../src/simulation/industries';

const HOUR = 3600;
const TOWN_SITES = ['goodsShed', 'freeRamp'] as const;

function dailyNeed(goods: Commodity[]) {
  return INDUSTRIES.filter((i) => TOWN_SITES.some((id) => id === i.id))
    .flatMap((i) => {
      const open = openSeconds(i.hours, 0, 24 * HOUR);
      return i.recipes
        .filter((r) => r.name.startsWith('Stadtbedarf'))
        .map((r) => ({ ...r.inputs[0], runs: open / r.duration }));
    })
    .filter((x) => goods.includes(x.commodity))
    .reduce((sum, x) => sum + x.amount * x.runs, 0);
}

function fullDay(s: GameState) {
  s.time = 0;
  for (let t = 0; t < 24 * HOUR; t += 10) {
    s.time += 10;
    tickProduction(s, 10);
  }
}

describe('Stadtbedarf Falkenried', () => {
  it.each(NEED_IDS)('deckt den Tagesbedarf %s einer Stadt', (need) => {
    expect(dailyNeed(NEEDS[need].goods)).toBeCloseTo(
      TOWNS.stadt.needs[need],
      6,
    );
  });

  it('weist eine unvollständige Aufteilung ab', () => {
    expect(() => townSupply('stadt', { Kohle: 30 })).toThrow('statt');
  });

  it('verbraucht an Freiladerampe und Güterschuppen genau einen Tagesbedarf', () => {
    const s = createWorld();
    const stores = (
      [
        ['freeRamp', 'Kohle'],
        ['freeRamp', 'Ziegel'],
        ['goodsShed', 'Kartoffeln'],
      ] as const
    ).map(([id, c]) => storeState(s, id, c)!);
    const before = stores.map((x) => ((x.amount = 40), x.consumed));
    fullDay(s);
    stores.forEach((x, i) => {
      expect(x.consumed - before[i]).toBeGreaterThan(0);
      expect(x.amount + x.consumed - before[i]).toBeCloseTo(40, 6);
    });
    expect(stores[0].consumed - before[0]).toBeCloseTo(
      TOWNS.stadt.needs.Brennstoff,
      6,
    );
  });
});

describe('Lindenau nimmt alles ab', () => {
  it('verkauft die Menge über dem Lager sofort weiter', () => {
    const s = createWorld();
    const store = storeState(s, 'lindenau', 'Schotter')!;
    const { amount, consumed } = store;
    expect(acceptance(s, 'lindenau', 'Schotter')).toBe(Infinity);
    receive(s, 'lindenau', 'Schotter', 500);
    expect(freeCapacity(s, 'lindenau', 'Schotter')).toBe(0);
    expect(store.amount + store.consumed).toBeCloseTo(
      amount + consumed + 500,
      6,
    );
  });

  it('nimmt nur Waren an, die es braucht', () => {
    const s = createWorld();
    expect(acceptance(s, 'lindenau', 'Seefisch')).toBe(0);
    expect(acceptance(s, 'freeRamp', 'Kohle')).toBe(
      freeCapacity(s, 'freeRamp', 'Kohle'),
    );
  });

  it('gilt nicht, wenn ein Mitspieler Lindenau besetzt', () => {
    const s = createWorld();
    s.linked = { partner: 'lindenau' } as GameState['linked'];
    expect(acceptance(s, 'lindenau', 'Schotter')).toBe(
      freeCapacity(s, 'lindenau', 'Schotter'),
    );
  });
});

it('nennt Ladestellen mit passendem Verhältniswort', () => {
  const s = createWorld();
  expect(siteAt('freeRamp', s)).toMatch(/^an der Freiladerampe/);
  expect(siteAt('goodsShed', s)).toBe('am Güterschuppen');
});
