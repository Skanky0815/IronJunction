import { expect, it } from 'vitest';
import { levelData } from '../../src/levels/catalog';
import { startStation } from '../../src/simulation/district';
import { scheduledDay } from '../../src/simulation/scheduled-plan';
import { dayTrains } from '../../src/simulation/timetable-preview';
import { linkedSchedule } from '../../src/simulation/linked-plan';
import { DAY } from '../../src/simulation/service-day';
import { restartServices } from '../../src/simulation/day-end-services';
import { stationTimetable } from '../../src/simulation/station-timetable';

it('verknüpft die Trassen beider Richtungen über dieselbe Zugnummer und Übergabezeit', () => {
  const f = startStation('falkenried'),
    w = startStation('westhafen');
  const trips = dayTrains(f);
  const runs = scheduledDay(w);
  for (const service of ['express', 'rapid'] as const) {
    const train = runs.find((t) => t.service === service)!;
    expect(train.entry).toBe('east-in');
    expect(train.exit).toBe('west-out');
    expect(
      trips.filter((t) => t.service === service).map((t) => t.number),
    ).not.toContain(train.number);
  }
  for (const service of ['passenger', 'goods'] as const) {
    const [out, back] = trips.filter((t) => t.service === service);
    const local = runs.filter((t) => t.service === service && !t.counter);
    expect(local[0].number).toBe(out.number);
    expect(local[0].entry).toBe('branch');
    expect(local[0].due).toBe(out.plannedDeparture);
    const returning = service === 'passenger' ? local[0] : local[1];
    expect(returning.exit).toBe('branch');
    expect(returning.departure).toBe(back.due);
  }
}, 30000);

it('berücksichtigt den Vorlauf nur bei tatsächlich durchfahrenen Stationen', () => {
  const s = startStation('westhafen');
  const segment = levelData('falkenried').links.connections.find(
    (c) => c.neighbour === 'lindenau',
  )!.segment;
  const meters = segment.meters;
  const times = () =>
    s
      .scheduledRuns!.filter((r) => !r.counter)
      .map((r) => {
        const c = s.consists.find((c) => c.id === r.consistId)!;
        return linkedSchedule(s, c, r.service, r.slot, r.visit);
      });
  const before = times();
  try {
    segment.meters += 4000;
    times().forEach((r, i) => {
      if (r.entry === 'branch') expect(r.due).toBeGreaterThan(before[i].due);
      else expect(r).toEqual(before[i]);
    });
  } finally {
    segment.meters = meters;
  }
}, 30000);

it('verwendet den eigenen Takt der Linie in Vorschau, Dienst und Folgetag', () => {
  const level = levelData('westhafen');
  const rapid = level.timetable.rapid!;
  const first = 36000,
    interval = 5400;
  try {
    level.timetable.rapid = { ...rapid, first, interval };
    const s = startStation(level.id);
    for (const day of [0, 1]) {
      if (day) {
        s.time += DAY;
        restartServices(s);
      }
      const trains = scheduledDay(s).filter((r) => r.service === 'rapid');
      expect(trains.slice(0, 2).map((r) => r.due)).toEqual([
        day * DAY + first,
        day * DAY + first + interval,
      ]);
      expect(trains[0].entry).toBe('east-in');
      expect(trains[1].entry).toBe('west-in');
      expect(
        stationTimetable(s).rows.some(
          (row) =>
            row.kind === 'planned' &&
            row.train.plannedArrival === trains[0].arrival,
        ),
      ).toBe(true);
    }
  } finally {
    level.timetable.rapid = rapid;
  }
}, 30000);

it('übernimmt geänderte Richtzeiten des manuellen Zuglaufs direkt aus dem Netzfahrplan', () => {
  const level = levelData('kleinwalde');
  const manual = level.timetable.manual!;
  try {
    level.timetable.manual = { ...manual, arrival: 29100, departure: 31100 };
    const s = startStation(level.id);
    expect(stationTimetable(s).rows.map((r) => r.at)).toEqual([29100, 31100]);
  } finally {
    level.timetable.manual = manual;
  }
}, 30000);
