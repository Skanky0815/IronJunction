import {
  receive,
  stock,
  routeAllowed,
} from '../../src/simulation/economy-state';
import { expect, it } from 'vitest';
import { startRegion } from '../../src/simulation/region-start';
import { networkTrains } from '../../src/simulation/network-calls';
import { regionalBalance } from '../../src/simulation/regional-balance';
import { advanceDistrictFreight } from '../../src/simulation/district-freight';
import { mixedTargets } from '../../src/simulation/region-transfer';
import { scheduledDay } from '../../src/simulation/scheduled-plan';
import { validateSave } from '../../src/persistence/save';
import { stationTimetable } from '../../src/simulation/station-timetable';

const stations = ['falkenried', 'westhafen', 'kleinwalde'] as const;
it.each(stations)(
  'verwendet in %s den vollständigen Bezirksfahrplan und genau einen Warenbedarf',
  (id) => {
    const s = startRegion(id);
    expect(s.interlockingMode).toBe('manual');
    expect(s.linked).toBeUndefined();
    const rows = regionalBalance(s);
    expect(rows.find((x) => x.commodity === 'Kohle')?.imports).toBe(529);
    expect(rows.reduce((n, x) => n + x.imports, 0)).toBeCloseTo(947);
    const trains = networkTrains(s);
    expect(
      trains.filter((t) => t.category === 'Dg').map((t) => t.number),
    ).toEqual([6102, 6101]);
    expect(trains.filter((t) => t.category !== 'Dg')).toHaveLength(84);
    const restored = validateSave(JSON.parse(JSON.stringify(s)));
    expect(networkTrains(restored)).toEqual(trains);
    expect(stationTimetable(restored)).toEqual(stationTimetable(s));
  },
);

it('bezieht die drei Stückgutwagen für das Sägewerk im Bezirk aus Westhafen', () => {
  const s = startRegion('falkenried');
  const t = s.economy.transports.find(
    (t) => t.to === 'saw' && t.commodity === 'Stückgut',
  )!;
  expect(t).toMatchObject({ from: 'westhafen', amount: 24, loaded: 24 });
  const orders = s.orders.filter((o) => o.transportId === t.id);
  expect(orders).toHaveLength(3);
  for (const o of orders) {
    expect(o).toMatchObject({ from: t.from, operation: 'unload', amount: 8 });
    expect(s.vehicles[o.vehicleId].load).toBe(8);
  }
  expect(validateSave(JSON.parse(JSON.stringify(s))).orders).toEqual(s.orders);
  t.from = 'lindenau';
  for (const o of orders) o.from = t.from;
  expect(() => validateSave(s)).toThrow(/Wagenauftrag/);
});

it.each(['westhafen', 'falkenried'] as const)(
  'leitet jede Fahrt durch %s aus dem Netzplan ab',
  (id) => {
    const s = startRegion(id);
    const day = scheduledDay(s);
    const numbers = day.flatMap((r) =>
      r.returnNumber ? [r.number, r.returnNumber] : [r.number],
    );
    const expected = networkTrains(s).filter(
      (t) => t.category !== 'Dg' && t.calls.some((c) => c.id === id),
    );
    expect(numbers.toSorted()).toEqual(
      expected.map((t) => t.number).toSorted(),
    );
    expect(
      day
        .filter((r) => r.service === 'rapid')
        .every((r) => r.arrival === r.departure),
    ).toBe(true);
  },
);

it('lässt die eingegangenen Dg-Wagen in Westhafen auf die Zugbildung warten', () => {
  const s = startRegion('westhafen');
  const trains = s.region!.district!.trains;
  s.time = trains.at(-1)!.calls.at(-1)!.time + 1;
  advanceDistrictFreight(s, s);
  const wagons = trains.flatMap((t) => t.wagons).filter((w) => w.vehicleId);
  expect(wagons.length).toBeGreaterThan(20);
  const group = s.consists.find((c) =>
    c.vehicleIds.includes(wagons[0].vehicleId!),
  )!;
  const to = (id: string) =>
    wagons.find((w) => w.destination === id)!.vehicleId!;
  const together = (a: string, b: string) => ({
    ...group,
    vehicleIds: [to(a), to(b)],
  });
  expect(mixedTargets(s, together('rosenburg', 'lindenau'), 'rosenburg')).toBe(
    false,
  );
  expect(mixedTargets(s, together('oststadt', 'lindenau'), 'rosenburg')).toBe(
    true,
  );
  s.time += 3600;
  advanceDistrictFreight(s, s);
  expect(
    wagons.every(
      (w) => !w.delivered && s.vehicles[w.vehicleId!].load === w.amount,
    ),
  ).toBe(true);
  expect(s.transfers.trips).toHaveLength(0);
  expect(validateSave(JSON.parse(JSON.stringify(s))).region).toEqual(s.region);
});

it('bucht eine Holzlieferung in Falkenried nur einmal am Ladehof Westhafen', () => {
  const s = startRegion('falkenried');
  const amount = stock(s, 'g4', 'Schnittholz');
  const before = regionalBalance(s).find(
    (x) => x.commodity === 'Schnittholz',
  )!.stock;
  expect(routeAllowed('saw', 'g4', s)).toBe(false);
  expect(routeAllowed('saw', 'westhafen', s)).toBe(true);
  receive(s, 'westhafen', 'Schnittholz', 5);
  expect(stock(s, 'g4', 'Schnittholz')).toBe(amount + 5);
  expect(stock(s, 'westhafen', 'Schnittholz')).toBe(amount + 5);
  expect(
    regionalBalance(s).find((x) => x.commodity === 'Schnittholz')!.stock,
  ).toBeCloseTo(before + 5);
});
