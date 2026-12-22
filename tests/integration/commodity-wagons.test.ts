import { expect, it } from 'vitest';
import type { Commodity, TransportOrder } from '../../src/shared/types';
import { industryState, stock } from '../../src/simulation/economy-state';
import {
  canWorkOrder,
  loadNeighbourOrder,
  wagonAmount,
} from '../../src/simulation/economy-wagons';
import { FREIGHT_TARIFF } from '../../src/simulation/prices';
import {
  cargoSpec,
  cargoWagonClasses,
} from '../../src/simulation/wagon-classes';
import { loadKind, wagonVehicle } from '../../src/simulation/wagon-vehicles';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { resolveLevel } from '../../src/test-levels/levels/wagenladung';

const commodities = Object.keys(FREIGHT_TARIFF) as Commodity[];

it('hat für alle Waren mindestens eine Bauart und eindeutige Ladegrenzen', () => {
  const served = new Set<Commodity>();
  for (const wagon of cargoWagonClasses) {
    const ids = new Set<Commodity>();
    for (const g of wagon.goods!) {
      expect(g.amount).toBeGreaterThan(0);
      expect(g.amount).toBeLessThanOrEqual(wagon.capacity);
      expect(g.duration).toBeGreaterThan(0);
      expect(ids.has(g.commodity)).toBe(false);
      ids.add(g.commodity);
      served.add(g.commodity);
    }
  }
  expect(served).toEqual(new Set(commodities));
  expect(commodities).toHaveLength(39);
});

it.each(commodities)(
  'übernimmt %s nur in geeignete Wagen und bis zur Ladegrenze',
  (commodity) => {
    const s = loadingWorld();
    const source = industryState(s, 'westhafen')!;
    const t: TransportOrder = {
      ...s.economy.transports.find((o) => o.commodity === 'Seefisch')!,
      commodity,
      assigned: 0,
      loaded: 0,
      amount: 100,
    };
    source.stores = [{ commodity, amount: 100, produced: 0, consumed: 0 }];
    for (const wagon of cargoWagonClasses) {
      const v = wagonVehicle(wagon, {
        id: wagon.key,
        number: wagon.mark,
        owner: 'Test',
      });
      v.kind = loadKind(wagon);
      s.vehicles[v.id] = v;
      const spec = cargoSpec(wagon.model, commodity);
      const order = { ...t };
      const amount = wagonAmount(v, order);
      if (!spec) {
        expect(amount).toBe(0);
        expect(
          resolveLevel(`wagenladung:${wagon.key}:${commodity}`),
        ).toBeUndefined();
        continue;
      }
      source.stores[0].amount = 100;
      expect(amount).toBe(spec.amount);
      expect(() => loadNeighbourOrder(s, v, order, amount + 1)).toThrow(
        /Lademenge/,
      );
      const o = loadNeighbourOrder(s, v, order, amount);
      expect(v).toMatchObject({ cargo: commodity, load: amount });
      expect(stock(s, 'westhafen', commodity)).toBeCloseTo(100 - amount);
      expect(o.duration).toBeGreaterThan(0);
      expect(canWorkOrder(v, o, s)).toBe(true);
      expect(canWorkOrder(v, { ...o, amount: amount + 1 }, s)).toBe(false);
    }
  },
);

const loads = (key: string) =>
  cargoWagonClasses.find((w) => w.key === key)!.goods!;
const limit = (key: string, id: Commodity) =>
  loads(key).find((g) => g.commodity === id)?.amount;
const ids = (key: string) => new Set(loads(key).map((g) => g.commodity));

it.each(['gml', 'gmlcab', 'iic13'])(
  '%s übernimmt die Trockenwaren des G A2',
  (key) => {
    const expected = ids('g');
    if (key === 'iic13') expected.add('Expressgut');
    expect(ids(key)).toEqual(expected);
    for (const spec of loads('g')) {
      if (['Stückgut', 'Konserven'].includes(spec.commodity))
        expect(limit(key, spec.commodity)).toBe(14);
      else if (spec.commodity.startsWith('Leere ') && key !== 'iic13')
        expect(limit(key, spec.commodity)).toBe(5);
      else expect(limit(key, spec.commodity)).toBe(spec.amount);
    }
  },
);

it.each(['smlpr', 'smlprcab'])(
  '%s hat dieselben Ladegrenzen wie der A4',
  (key) => {
    expect(loads(key)).toEqual(loads('smlru'));
    for (const id of [
      'Maschinen',
      'Stahlprofile',
      'Größere Fahrzeuge',
    ] as const)
      expect(limit(key, id)).toBe(14);
  },
);

it.each([
  ['ot', 12.5],
  ['omk', 15],
  ['omku', 15],
  ['ommk', 20],
  ['otmmk', 20],
] as const)(
  '%s nimmt mineralisches Schüttgut bis zum Ladegewicht auf',
  (key, amount) => {
    for (const id of ['Kohle', 'Schotter', 'Eisenerz', 'Kalkstein'] as const)
      expect(limit(key, id)).toBe(amount);
  },
);

it('unterscheidet Trichter-, Hochbord-, Arbeits- und Spezialwagen', () => {
  expect(ids('ot')).toEqual(
    new Set(['Kohle', 'Schotter', 'Eisenerz', 'Kalkstein']),
  );
  expect(loads('otmmk')).toEqual(loads('ommk'));
  for (const key of ['x', 'xcab', 'xplatform'])
    expect(limit(key, 'Schotter')).toBe(10);
  expect([...ids('kr')]).toEqual(['Gebrannter Kalk']);
  expect([...ids('fischwagen')]).toEqual(['Seefisch']);
  expect([...ids('hh')]).toEqual(['Rundholz']);
  expect(cargoWagonClasses.some((c) => c.key === 'pwg')).toBe(false);
});
