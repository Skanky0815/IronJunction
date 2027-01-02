import { expect, it } from 'vitest';
import {
  districtPreview,
  freightPreview,
} from '../../src/test-levels/regional-freight';
import { districtFormations } from '../../src/simulation/district-formation';
import { advanceDistrictFreight } from '../../src/simulation/district-freight';
import { cargoSpec } from '../../src/simulation/wagon-classes';
import { stock } from '../../src/simulation/economy-state';
import { DAY } from '../../src/simulation/service-day';

it('bildet die beiden gemischten Dg aus verfügbaren Bauarten', () => {
  const { run } = districtPreview();
  const { trains, coal } = run.district!;
  expect(coal).toBe(99);
  expect(
    trains.map((t) => [
      t.number,
      t.wagons.length,
      t.wagons.reduce((a, w) => a + w.amount, 0),
    ]),
  ).toEqual([
    [6102, 25, 452],
    [6101, 25, 376],
  ]);
  expect(trains[0].length).toBeCloseTo(265.04);
  expect(trains[1].length).toBeCloseTo(288.363);
  const cars = trains.flatMap((t) => t.wagons);
  expect(new Set(cars.map((w) => w.id)).size).toBe(cars.length);
  for (const w of cars) {
    expect(w.amount).toBeGreaterThan(0);
    expect(w.amount).toBeLessThanOrEqual(
      cargoSpec(w.model, w.commodity)!.amount,
    );
  }
  expect(freightPreview().run.district).toBeUndefined();
});

it('bestellt den Ganzzug erst ab 396 t Restbedarf und bündelt Salz', () => {
  const plan = (coal: number, salt: number) =>
    districtFormations(
      new Map([
        ['Kohle', coal],
        ['Salz', salt],
      ]),
      28800,
    );
  const below = plan(825, 11);
  expect(below.trains).toHaveLength(2);
  expect(below.coal).toBe(395);
  expect(
    below.trains.flatMap((t) => t.wagons).some((w) => w.commodity === 'Salz'),
  ).toBe(false);
  const full = plan(826, 12);
  expect(full.trains[1].wagons[0]).toMatchObject({
    commodity: 'Salz',
    amount: 12,
  });
  expect(full.trains[2].length).toBeCloseTo(253.84);
  expect(full.trains[2].wagons.every((w) => w.commodity === 'Kohle')).toBe(
    true,
  );
  expect(full.coal).toBe(0);
  expect(plan(850, 0).coal).toBe(20);
  expect(plan(0, 0).trains).toEqual([]);
});

it('reserviert erst am Verteiler und bucht die Ladung am Ziel genau einmal', () => {
  const r = districtPreview(true);
  const s = r.home.state;
  const p = r.port.state;
  const [west, , extra] = r.run.district!.trains;
  expect(extra.number).toBe(6112);
  const advance = (time: number) => {
    s.time = p.time = time;
    advanceDistrictFreight(s, p);
  };
  const arrival = west.calls.at(-1)!.time;
  advance(arrival - 1);
  expect(west.wagons.every((w) => !w.destination)).toBe(true);
  advance(arrival);
  const cars = west.wagons.filter(
    (w) => w.destination === 'grossstadt' && w.commodity === 'Kohle',
  );
  expect(cars.length).toBeGreaterThan(0);
  const amount = cars.reduce((n, w) => n + w.amount, 0);
  const before = stock(s, 'grossstadt', 'Kohle');
  const due = cars[0].due!;
  advance(due - 1);
  expect(stock(s, 'grossstadt', 'Kohle')).toBe(before);
  advance(due);
  advance(due + 1);
  expect(stock(s, 'grossstadt', 'Kohle')).toBeCloseTo(before + amount);
  expect(cars.every((w) => w.delivered === due)).toBe(true);
  expect(r.run.district!.trains).toHaveLength(3);
});

it('zieht noch beladene Dg-Wagen vor der nächsten Bestellung ab', () => {
  const r = districtPreview(true);
  const s = r.home.state;
  s.time += DAY;
  r.port.state.time = s.time;
  advanceDistrictFreight(s, r.port.state);
  expect(r.run.district!.trains).toHaveLength(3);
  expect(r.run.district!.coal).toBe(0);
});
