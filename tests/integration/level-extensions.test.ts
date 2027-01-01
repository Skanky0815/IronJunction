import { expect, it, vi } from 'vitest';
import {
  levelData,
  stationKeys,
  networkLevel,
  type StationKey,
} from '../../src/levels/catalog';
import { startStation } from '../../src/simulation/district';
import { validateSave } from '../../src/persistence/save';
import { course } from '../../src/ui/tutorial/course';
import { lessonBox, lessonEngine } from '../../src/ui/tutorial/steps';
import { scheduledDay } from '../../src/simulation/scheduled-plan';
import {
  announcementDue,
  specialGap,
} from '../../src/simulation/special-trains';
import { upcomingTrains } from '../../src/simulation/timetable-preview';
import { variableSlot } from '../../src/simulation/district-special';
import { prepareDeparture } from '../../src/simulation/passenger-exchange';
import { platformHalt } from '../../src/simulation/run-plan';
import { exchangeRun } from '../../src/simulation/exchange-plan';
import { DAY } from '../../src/simulation/service-day';
import { routeFor } from '../../src/simulation/district-plan';
import {
  GRAPH_STATIONS,
  STATION_LINES,
} from '../../src/levels/network/station-graph';

vi.mock('../../src/levels/registry', async (importOriginal) => {
  const { levels } =
    await importOriginal<typeof import('../../src/levels/registry')>();
  const base = levels.kleinwalde;
  const probe = {
    ...base,
    id: 'neustadt',
    station: { ...base.station, id: 'nst', name: 'Neustadt' },
    timetable: {
      manual: { ...base.timetable.manual, calls: ['neustadt'], arrival: 29300 },
    },
    tutorial: {
      ...base.tutorial!,
      chapters: [
        {
          title: 'Testfahrt',
          steps: [
            {
              kind: 'drive',
              edge: 'platform',
              distance: 88,
              label: 'Eigener Halt',
              text: 'Fahren Sie zum Halt.',
            },
          ],
        },
      ],
    },
  };
  return { levels: { ...levels, neustadt: probe } };
});

it('startet einen vierten Bahnhof allein aus seinem Datensatz und lädt ihn wieder', () => {
  const id = 'neustadt' as StationKey;
  expect(stationKeys).toContain(id);
  expect(GRAPH_STATIONS.some((station) => station.id === id)).toBe(false);
  expect(STATION_LINES.some((l) => l.a === id || l.b === id)).toBe(false);
  const s = startStation(id);
  expect(s.levelId).toBe(id);
  expect(s.network.stations?.[0].name).toBe('Neustadt');
  expect(networkLevel(s.network)).toBe(levelData(id));
  expect(networkLevel(s.network)?.timetable.manual?.arrival).toBe(29300);
  expect(s.goods).toBeUndefined();
  expect(lessonBox(s)).toBe('Kwf');
  expect(lessonEngine(s)).toBe(levelData(id).tutorial!.engine);
  const steps = course(s);
  expect(steps).toHaveLength(1);
  expect(steps[0].command!(s, s.consists[0])).toMatchObject({
    type: 'driveTo',
    distance: 88,
  });
  expect(validateSave(structuredClone(s)).levelId).toBe(id);
  expect(startStation('kleinwalde').network.stations?.[0].name).toBe(
    'Kleinwalde',
  );
});

const variable = { seed: 'zusatz', spread: 0, lead: 240, restart: 32100 };

it('tauscht Regel- und Sonderfahrten samt Takt und Vorlauf bei der Disposition', () => {
  const level = levelData('falkenried');
  const original = level.timetable;
  try {
    level.timetable = {
      ...original,
      rapid: { ...original.rapid!, first: null, interval: 1200, variable },
      special: {
        ...original.special!,
        variable: undefined,
        first: 30000,
        interval: 1800,
      },
    };
    const s = startStation(level.id);
    const rapid = s.rapid!;
    expect(rapid.nextDue).toBe(s.time + 1200);
    expect(s.special!.nextDue).toBe(30000);
    expect(specialGap(s, rapid, 'rapid')).toBe(1200);
    expect(upcomingTrains(s, 100).some((r) => r.service === 'rapid')).toBe(
      false,
    );
    expect(upcomingTrains(s, 100).some((r) => r.service === 'special')).toBe(
      true,
    );
    expect(validateSave(structuredClone(s)).rapid?.nextDue).toBe(rapid.nextDue);
    s.time = rapid.nextDue - 241;
    expect(announcementDue(s, 'rapid', rapid.nextDue)).toBe(false);
    s.time++;
    expect(announcementDue(s, 'rapid', rapid.nextDue)).toBe(true);
    level.timetable.rapid = {
      ...original.rapid!,
      first: null,
      variable: { ...variable, spread: 1 },
    };
    expect(() => routeFor(s, 'rapid')).toThrow(/variabler Fahrplan/);
  } finally {
    level.timetable = original;
  }
});

it('zeigt eine variable Trasse erst ab der Ankündigung und übernimmt die Neustartzeit', () => {
  const level = levelData('westhafen');
  const original = level.timetable;
  try {
    level.timetable = {
      ...original,
      rapid: { ...original.rapid!, first: null, interval: 3600, variable },
      special: { ...original.special!, variable: undefined, first: 34200 },
    };
    const s = startStation(level.id);
    const r = s.scheduledRuns!.find((r) => r.service === 'rapid')!;
    expect(r.slot).toBe(s.time + 3600);
    expect(validateSave(structuredClone(s)).scheduledRuns).toEqual(
      s.scheduledRuns,
    );
    s.time = r.due - 241;
    expect(scheduledDay(s)).not.toContain(r);
    expect(scheduledDay(s).some((x) => x.service === 'special')).toBe(true);
    s.time++;
    expect(scheduledDay(s)).toContain(r);
    s.time = 20.5 * 3600;
    expect(variableSlot(s, 'rapid', 2)).toBe(DAY + variable.restart);
  } finally {
    level.timetable = original;
  }
});

it('richtet Wagenwechsel und Türen nach der örtlichen Aufgabe aus', () => {
  const level = levelData('westhafen');
  const { duties, stock, timetable } = level;
  const exchange = duties.find((d) => d.kind === 'exchange')!;

  try {
    level.duties = duties.map((d) =>
      d === exchange
        ? { ...d, service: 'rapid' }
        : d.kind === 'stop' && d.service === 'rapid'
          ? { ...d, service: 'goods' }
          : d,
    );
    level.stock = {
      ...stock,
      lines: {
        ...stock.lines,
        rapid: stock.lines.goods,
        goods: stock.lines.rapid,
      },
      through: {
        ...stock.through,
        rapid: stock.through.goods,
        goods: stock.through.rapid,
      },
    };
    level.timetable = {
      ...timetable,
      rapid: { ...timetable.rapid!, first: 32400 },
      goods: { ...timetable.rapid!, first: 33300 },
    };
    const s = startStation(level.id);
    expect(exchangeRun(s)?.service).toBe('rapid');
    expect(platformHalt(s.network, 'rapid')).toBe(false);
    expect(platformHalt(s.network, 'goods')).toBe(true);
    expect(validateSave(structuredClone(s)).scheduledRuns).toEqual(
      s.scheduledRuns,
    );
    for (const service of ['rapid', 'goods'] as const) {
      const r = s.scheduledRuns!.find((r) => r.service === service)!;
      const c = s.consists.find((c) => c.id === r.consistId)!;
      prepareDeparture(s, c, {
        ...r,
        phase: 'boarding',
        ready: s.time,
        departure: s.time,
      });
      expect(c.doorHold).toBe(service === 'goods' ? s.time : undefined);
    }
  } finally {
    Object.assign(level, { duties, stock, timetable });
  }
});
