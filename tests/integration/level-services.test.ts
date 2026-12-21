import { expect, it } from 'vitest';
import { startStation } from '../../src/simulation/district';
import { stationTimetable } from '../../src/simulation/station-timetable';
import { restartServices } from '../../src/simulation/day-end-services';
import { DAY } from '../../src/simulation/service-day';
import { LINE_SLOTS } from '../../src/simulation/district-plan';
import { stationKeys } from '../../src/shared/district';

it.each(stationKeys)(
  'plant %s unabhängig von der Navigation und setzt den Betriebstag fort',
  (id) => {
    const s = startStation(id);
    const first = stationTimetable(s);
    expect(first.rows.length).toBeGreaterThan(0);
    delete s.network.stations![0].navigation;
    expect(stationTimetable(s)).toEqual(first);
    s.time += DAY;
    restartServices(s);
    const rows = stationTimetable(s).rows;
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((row) => row.at >= DAY)).toBe(true);
  },
);
it('ordnet der Wende am Endbahnhof die nächste Trasse der gemeinsamen Linie zu', () => {
  const f = startStation('falkenried'),
    w = startStation('westhafen');
  const run = w.scheduledRuns!.find(
    (r) => r.service === 'passenger' && !r.counter,
  )!;
  expect(run.slot).toBe(f.passenger!.nextDue);
  expect(run.departure).toBe(run.slot + LINE_SLOTS.passenger.interval);
  expect(
    stationTimetable(w).rows.some(
      (row) =>
        row.kind === 'planned' &&
        row.train.number === '802 → 803' &&
        row.train.track === 'P3' &&
        row.train.plannedDeparture === run.departure,
    ),
  ).toBe(true);
});
it('führt den PmG als manuelle Fahrt mit Richtzeiten', () => {
  const s = startStation('kleinwalde');
  expect(stationTimetable(s).rows.map((r) => r.at)).toEqual([
    8 * 3600 + 180,
    8 * 3600 + 1800,
  ]);
  expect(s.scheduledRuns).toBeUndefined();
  expect(s.passenger).toBeUndefined();
});
