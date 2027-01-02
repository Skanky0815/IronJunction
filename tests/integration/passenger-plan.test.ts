import { expect, it } from 'vitest';
import { passengerPlan } from '../../src/simulation/passenger-plan';
import {
  DAY,
  SERVICE_END,
  SERVICE_START,
} from '../../src/simulation/service-day';
import { MAINTENANCE } from '../../src/simulation/maintenance';
import { STATION_LINES, lineId } from '../../src/levels/network/station-graph';

it('plant 86 Reisezüge mit denselben Garnituren am Folgetag', () => {
  const duties = passengerPlan(SERVICE_START);
  const runs = duties.flatMap((d) => d.runs);
  expect(new Set(runs.map((r) => r.path.number)).size).toBe(86);
  expect(
    ['P', 'S', 'D'].map(
      (k) => runs.filter((r) => r.path.category === k).length,
    ),
  ).toEqual([72, 4, 10]);
  const ids = duties.flatMap((d) => d.runs[0].vehicles.map((v) => v.id));
  expect(new Set(ids).size).toBe(ids.length);
  const next = passengerPlan(DAY + SERVICE_START).flatMap((d) => d.runs);
  expect(next.map((r) => r.path.slot)).toEqual(
    runs.map((r) => r.path.slot + DAY),
  );
  expect(next.map((r) => r.vehicles.map((v) => v.id))).toEqual(
    runs.map((r) => r.vehicles.map((v) => v.id)),
  );
});

it('wendet jede Garnitur am Ziel und lässt Zeit für Dienste am Heimatort', () => {
  for (const { runs, home, stops } of passengerPlan(0)) {
    let ready = SERVICE_START;
    let place = home;
    const [engine, ...cars] = runs[0].vehicles;
    for (const [i, { path, vehicles }] of runs.entries()) {
      expect(path.calls[0].name).toBe(place);
      expect(path.slot).toBeGreaterThanOrEqual(ready);
      expect(vehicles).toEqual([
        engine,
        ...(i % 2 ? [...cars].reverse() : cars),
      ]);
      const end = path.calls.at(-1)!;
      expect(end.arrival!).toBeLessThanOrEqual(SERVICE_END);
      place = end.name;
      ready =
        end.arrival! +
        720 +
        (stops.some((stop) => stop.index === i + 1)
          ? MAINTENANCE.duration + 75
          : 0);
    }
    expect(place).toBe(home);
  }
});

it('führt S nur mit Halt in Großstadt und D mit vier Zwischenhalten', () => {
  for (const { path } of passengerPlan(0).flatMap((d) => d.runs)) {
    if (path.category === 'P') continue;
    const stops = path.calls
      .slice(1, -1)
      .filter((c) => c.arrival !== c.departure);
    if (path.category === 'S')
      expect(stops.map((c) => c.id)).toEqual(['grossstadt']);
    else expect(stops).toHaveLength(4);
  }
});

it('trennt Reisezüge auf eingleisigen Abschnitten und je Richtung auf Doppelgleis', () => {
  const tracks = new Map<string, [number, number][]>();
  for (const { path } of passengerPlan(0).flatMap((d) => d.runs)) {
    for (const [i, to] of path.calls.slice(1).entries()) {
      const from = path.calls[i];
      const id = lineId(from.id, to.id);
      const double = STATION_LINES.find((l) => l.id === id)?.double;
      const key = double ? id + from.id : id;
      const slots = tracks.get(key) ?? [];
      expect(
        slots.some(([a, b]) => from.departure! < b && to.arrival! > a),
        key,
      ).toBe(false);
      slots.push([from.departure!, to.arrival!]);
      tracks.set(key, slots);
    }
  }
});

it('führt den Oldenburger Sonderzug mit festen Nummern und ohne Pendlerplätze', () => {
  const duty = passengerPlan(0).find((d) => d.runs[0].path.number === 209)!;
  const [out, back] = duty.runs;
  expect(out.vehicles.map((v) => v.number)).toEqual(['P 4.2 · 175', '1', '26']);
  expect(back.path.number).toBe(210);
  expect(back.vehicles.map((v) => v.number)).toEqual([
    'P 4.2 · 175',
    '26',
    '1',
  ]);
  for (const v of out.vehicles.slice(1))
    expect(v).toMatchObject({
      capacity: 0,
      load: 0,
      administration: 'oldenburg',
    });
  expect(
    duty.runs.map(
      (r) => r.path.calls.find((c) => c.id === 'westhafen')!.arrival,
    ),
  ).toEqual([45600, 58500]);
});
