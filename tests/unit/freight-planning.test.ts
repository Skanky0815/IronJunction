import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { COUPLER_GAP } from '../../src/simulation/track';
import { planFreightWagons } from '../../src/simulation/freight-planning';
import { stock, storeState } from '../../src/simulation/economy-state';
import { wagonClasses, wagonSpec } from '../../src/simulation/wagon-classes';
import { finishedWagon } from '../../src/simulation/finished-vehicles';
import type {
  Commodity,
  GameState,
  TransportOrder,
} from '../../src/shared/types';

function order(commodity: Commodity, amount: number): TransportOrder {
  return {
    id: 'test-transport',
    demandId: 'test-demand',
    from: 'lindenau',
    to: commodity === 'Stückgut' ? 'goodsShed' : 'saw',
    commodity,
    amount,
    assigned: 0,
    loaded: 0,
    delivered: 0,
    createdAt: 28800,
    cancelled: false,
    status: 'open',
    closedAt: null,
  };
}

function demand(commodity: Commodity, amount: number): GameState {
  const s = createWorld();
  s.economy.transports = [order(commodity, amount)];
  return s;
}

const plan = (s: GameState, limit = 130) => planFreightWagons(s, 1, 28, limit);

describe('Bedarf der Übergabe', () => {
  it('plant bei nur 6 m Restlänge einen Ot mit höchstens 12,5 t Kohle', () => {
    const s = demand('Kohle', 15);
    s.economy.transports[0].to = 'bw';
    expect(plan(s, 34)).toMatchObject([
      {
        spec: { classKey: 'ot', brakeCab: false },
        amount: 12.5,
        operation: 'unload',
      },
    ]);
  });

  it('plant einen angeforderten A6 für 15 t Kohle bei 8 m Restlänge', () => {
    const s = demand('Kohle', 15);
    s.economy.transports[0].to = 'bw';
    expect(
      planFreightWagons(s, 1, 28, 36, undefined, {
        classKey: 'omku',
        maxWagons: 1,
      }),
    ).toMatchObject([
      { spec: { classKey: 'omku' }, amount: 15, operation: 'unload' },
    ]);
  });

  it('bildet einen passenden Wagen für eine kleine Sendung ohne Füllwagen', () => {
    const s = demand('Stückgut', 3);
    const before = structuredClone(s);
    const wagons = plan(s);
    expect(wagons).toHaveLength(1);
    expect(wagons[0]).toMatchObject({ amount: 3, operation: 'unload' });
    expect(['g', 'gml', 'gmlcab']).toContain(wagons[0].spec.classKey);
    const c = wagonClasses.find((c) => c.key === wagons[0].spec.classKey)!;
    expect(c.goods?.some((g) => g.commodity === 'Stückgut')).toBe(true);
    expect(s).toEqual(before);
  });

  it('berücksichtigt zugeteilte Mengen und fehlende Ware', () => {
    const s = demand('Rundholz', 60);
    s.economy.transports[0].assigned = 60;
    expect(plan(s)).toEqual([]);
    s.economy.transports[0].assigned = 0;
    storeState(s, 'lindenau', 'Rundholz')!.amount = 0;
    expect(plan(s)).toEqual([]);
  });

  it('überschreitet weder Bestand noch die mit Lok und Pw verfügbare Länge', () => {
    const s = demand('Rundholz', 500);
    storeState(s, 'lindenau', 'Rundholz')!.amount = 17;
    const wagons = plan(s, 52);
    expect(wagons.reduce((sum, p) => sum + p.amount, 0)).toBeLessThanOrEqual(
      stock(s, 'lindenau', 'Rundholz'),
    );
    const length = wagons.reduce((sum, p) => {
      const c = wagonClasses.find((c) => c.key === p.spec.classKey)!;
      expect(finishedWagon(c)).toBe(true);
      expect(c.goods?.some((g) => g.commodity === 'Rundholz')).toBe(true);
      expect(p.amount).toBeLessThanOrEqual(c.capacity);
      return sum + wagonSpec(c.model, p.spec.brakeCab).length + COUPLER_GAP;
    }, 28);
    expect(length).toBeLessThanOrEqual(52);
  });

  it('verbraucht Quellbestand auch bei mehreren Aufträgen nur einmal', () => {
    const s = demand('Stückgut', 20);
    s.economy.transports.push({ ...order('Stückgut', 20), id: 'second' });
    storeState(s, 'lindenau', 'Stückgut')!.amount = 5;
    expect(plan(s).reduce((sum, p) => sum + p.amount, 0)).toBe(5);
  });

  it('wählt Bauarten reproduzierbar nach Seed und verteilt Rundholz auf mehrere passende Modelle', () => {
    const s = demand('Rundholz', 30);
    expect(plan(s)).toEqual(plan(structuredClone(s)));
    const models = new Set<string>();
    for (let seed = 1; seed <= 30; seed++) {
      s.seed = seed;
      for (const p of plan(s)) models.add(p.spec.classKey);
    }
    expect(models.size).toBeGreaterThan(1);
  });

  it('rechnet vorhandene freie lokale Wagen vor neu angeforderten Leerwagen an', () => {
    const s = demand('Schotter', 10);
    s.economy.transports[0].from = 'mine';
    s.economy.transports[0].to = 'lindenau';
    s.orders = [];
    for (const v of Object.values(s.vehicles)) v.load = 0;
    expect(plan(s)).toEqual([]);
    s.consists = s.consists.filter((c) => c.vehicleIds.includes('lok-01'));
    expect(plan(s)).toMatchObject([{ amount: 10, operation: 'load' }]);
  });
});

it('plant keine weiteren Leerwagen für Ware, die bereits zugeteilte Wagen benötigen', () => {
  const s = demand('Schotter', 20);
  const t = s.economy.transports[0];
  t.from = 'mine';
  t.to = 'lindenau';
  t.assigned = 10;
  s.consists = s.consists.filter((c) => c.vehicleIds.includes('lok-01'));
  storeState(s, 'mine', 'Schotter')!.amount = 10;
  expect(plan(s)).toEqual([]);
  storeState(s, 'mine', 'Schotter')!.amount = 20;
  expect(plan(s)).toMatchObject([{ amount: 10, operation: 'load' }]);
});
