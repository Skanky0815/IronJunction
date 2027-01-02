import { assignLoad } from '../helpers/freight-orders';
import { wagonReason } from '../../src/simulation/transfer-depart';
import { levelData } from '../../src/levels/catalog';
import {
  announceExpressGoods,
  bringExpressGoods,
} from '../../src/simulation/express-goods';
import { validateSave } from '../../src/persistence/save';
import { groupBlocked, setDown } from '../../src/simulation/wagon-handover';
import { freightOrigin } from '../../src/simulation/freight-direction';
import {
  exchangeAction,
  exchangeRun,
} from '../../src/simulation/exchange-plan';
import { it, expect } from 'vitest';
import { stationKeys } from '../../src/shared/district';
import { startStation } from '../../src/simulation/district';
import { planEconomy, cancelTransport } from '../../src/simulation/economy';
import { assignableWagons } from '../../src/simulation/wagon-assignment';
import { requestFreight } from '../../src/simulation/freight';

it.each(stationKeys)(
  'plant in %s nur lokale Betriebe und die zugehörigen Gegenstellen',
  (id) => {
    const s = startStation(id);
    const ids = s.economy.industries.map((i) => i.id);
    const orders = s.orders.map((o) => o.id);
    planEconomy(s);
    expect(s.orders.map((o) => o.id)).toEqual(orders);
    expect(new Set(s.orders.map((o) => o.vehicleId)).size).toBe(orders.length);
    for (const t of s.economy.transports) {
      const d = s.economy.demands.find((x) => x.id === t.demandId)!;
      expect(ids).toContain(d.industryId);
      expect([t.from, t.to]).toContain(d.industryId);
      expect(t.assigned).toBeLessThanOrEqual(t.amount);
    }
    for (const o of s.orders) {
      expect(s.network.edges[o.site]).toBeDefined();
      expect(s.vehicles[o.vehicleId].orderId).toBe(o.id);
    }
  },
);
it.each(['kleinwalde', 'westhafen'] as const)(
  'legt in %s keine fremde Übergabe an',
  (id) => {
    const s = startStation(id);
    expect(() => requestFreight(s)).toThrow('Übergabe auf Abruf');
    expect(s.freight).toBeUndefined();
  },
);
it('hält die Dg-Bindung auch bei manueller Zuweisung ein', () => {
  const s = startStation('westhafen');
  const local = s.economy.transports.find(
    (t) => t.from === 'k2' && t.to === 'g4',
  )!;
  cancelTransport(s, local.id);
  const forDepot = s.economy.transports.find((t) => t.to === 'bw')!;
  const forTrain = s.economy.transports.find((t) => t.to === 'falkenried')!;
  expect(assignableWagons(s, forDepot).length).toBeGreaterThan(0);
  expect(assignableWagons(s, forTrain)).toHaveLength(0);
  planEconomy(s);
  expect(forDepot.assigned).toBe(0);
  assignLoad(s, 'wagen-01', 'k2', 'bw');
  expect(forDepot.assigned).toBeGreaterThan(0);
  expect(forTrain.assigned).toBe(0);
});

it.each(['kleinwalde', 'westhafen'] as const)(
  'weist in %s fremdes Expressgut auch beim Laden ab',
  (id) => {
    const s = startStation(id);
    announceExpressGoods(s);
    expect(s.expressGoods).toBeUndefined();
    expect(() => freightOrigin(s)).toThrow('Übergabe auf Abruf');
    s.expressGoods = {
      vehicleId: 'expressgut-1',
      day: 0,
      phase: 'announced',
      detachedVisit: 0,
      missed: false,
    };
    expect(() => validateSave(JSON.parse(JSON.stringify(s)))).toThrow();
  },
);
it('liest Expressgutmenge, Wagen und Zugdienst aus dem Level', () => {
  const s = startStation('falkenried');
  const plan = levelData('falkenried').freight;
  const original = plan.express!;
  try {
    delete s.expressGoods;
    plan.express = {
      ...original,
      probability: 1,
      amount: 1,
      wagon: { ...original.wagon, id: 'test-express' },
    };
    announceExpressGoods(s);
    expect(s.expressGoods).toMatchObject({ vehicleId: 'test-express' });
    expect(bringExpressGoods(s, s.express!)).toEqual([]);
    s.time = 10 * 3600;
    expect(bringExpressGoods(s, s.rapid!)).toEqual([]);
    expect(bringExpressGoods(s, s.express!)).toEqual(['test-express']);
    expect(s.vehicles['test-express'].load).toBe(1);
    expect(
      wagonReason(s, { ...s.consists[0], vehicleIds: ['test-express'] }),
    ).toContain('Expressgutwagen');
    expect(bringExpressGoods(s, s.express!)).toEqual([]);
  } finally {
    plan.express = original;
  }
});
it.each(stationKeys)(
  'prüft in %s die Wagenfolge vor dem Absetzen und sperrt rollende Verbände',
  (id) => {
    const s = startStation(id);
    const c = s.consists.find((c) => !c.offstage)!;
    const before = structuredClone(s.consists);
    expect(setDown(s, c, ['falscher-wagen'])).toContain('Zugschluss');
    expect(s.consists).toEqual(before);
    expect(groupBlocked(s, { ...c, speed: 1 })).toBe(true);
  },
);
it('ermittelt den Dg-Auftrag über die im Level festgelegte Richtung', () => {
  const s = startStation('westhafen');
  const r = exchangeRun(s)!;
  const job = levelData('westhafen').duties.find((d) => d.kind === 'exchange')!;
  expect(
    wagonReason(s, { ...s.consists[0], vehicleIds: job.yard.wagons }),
  ).toContain('Dg');
  const before = job.yard.dropDirection;
  try {
    expect(exchangeAction(s, r)).toBe('drop');
    job.yard.dropDirection = 'east';
    expect(exchangeAction(s, r)).toBe('collect');
  } finally {
    job.yard.dropDirection = before;
  }
});
