import { levelData } from '../../src/levels/catalog';
import { dwellTime, platformHalt } from '../../src/simulation/run-plan';
import { dayTrains } from '../../src/simulation/timetable-preview';
import { announceTrain } from '../../src/simulation/timetable';
import { expect, it } from 'vitest';
import { stationKeys } from '../../src/shared/district';
import { validateSave } from '../../src/persistence/save';
import { startStation } from '../../src/simulation/district';
import { dayEndBlockers } from '../../src/simulation/day-end';
import { waitingTrains } from '../../src/simulation/dispatching';
import {
  manualService,
  operatingRuns,
  regularRun,
} from '../../src/simulation/operating-runs';

it.each(stationKeys)(
  'ordnet in %s jedem Zuglauf auch nach dem Laden genau einen Verband zu',
  (id) => {
    const s = startStation(id);
    const runs = operatingRuns(s);
    expect(runs.length).toBeGreaterThan(0);
    expect(new Set(runs.map((r) => r.consistId)).size).toBe(runs.length);
    for (const trip of runs) {
      expect(s.consists.some((c) => c.id === trip.consistId)).toBe(true);
      if (trip.kind === 'dispatch' || trip.kind === 'slot')
        expect(regularRun(s, trip.consistId)?.run).toBe(trip.run);
    }
    expect(operatingRuns(validateSave(JSON.parse(JSON.stringify(s))))).toEqual(
      runs,
    );
  },
);

it('folgt beim manuellen PmG dem Verband der Lok', () => {
  const s = startStation('kleinwalde');
  const trip = manualService(s)!;
  const c = s.consists.find((c) => c.id === trip.consistId)!;
  c.id = 'anderer-verband';
  expect(manualService(s)?.consistId).toBe(c.id);
  s.guideTimes!.arrival = s.time;
  expect(manualService(s)?.phase).toBe('boarding');
});

it('führt die fällige Wende in der Zugfolge und sperrt während des Halts den Tageswechsel', () => {
  const s = startStation('westhafen');
  const trip = operatingRuns(s).find(
    (t) => t.kind === 'slot' && t.service === 'passenger' && !t.run.counter,
  );
  if (trip?.kind !== 'slot') throw Error('Wende fehlt');
  s.time = trip.due;
  expect(
    waitingTrains(s).filter((t) => t.consistId === trip.consistId),
  ).toHaveLength(1);
  expect(dayEndBlockers(s)).toEqual([]);
  trip.run.phase = 'boarding';
  expect(dayEndBlockers(s)).toHaveLength(1);
  expect(waitingTrains(s).some((t) => t.consistId === trip.consistId)).toBe(
    false,
  );
});

it('übernimmt einen geänderten S-Halt aus dem Level in Vorschau und Zugmeldung', () => {
  const s = startStation('falkenried');
  const stock = levelData('falkenried').stock;
  const lines = stock.lines;
  expect(platformHalt(s.network, 'rapid')).toBe(false);
  try {
    stock.lines = { ...lines, rapid: { ...lines.rapid!, dwell: 75 } };
    expect(platformHalt(s.network, 'rapid')).toBe(true);
    const { number, heading, due, plannedArrival, plannedDeparture } =
      dayTrains(s).find((t) => t.service === 'rapid')!;
    expect(plannedDeparture).toBe(plannedArrival + 75);
    const c = s.consists.find((c) => c.id === s.rapid!.consistId)!;
    expect(announceTrain(s, 'rapid', c, heading, due)).toMatchObject({
      number,
      plannedArrival,
      plannedDeparture,
    });
  } finally {
    stock.lines = lines;
  }
});

it('liest den S-Halt und die manuelle Wende aus den jeweiligen Diensten', () => {
  const w = startStation('westhafen');
  const k = startStation('kleinwalde');
  const trip = operatingRuns(w).find((t) => t.service === 'rapid');
  if (trip?.kind !== 'slot') throw Error('S-Zug fehlt');
  expect(platformHalt(w.network, 'rapid')).toBe(true);
  expect(trip.run.departure - trip.run.arrival).toBe(dwellTime(w, 'rapid'));
  const { guide } = manualService(k)!;
  expect(platformHalt(k.network, 'passenger')).toBe(true);
  expect(dwellTime(k, 'passenger')).toBe(guide.departure - guide.arrival);
});
