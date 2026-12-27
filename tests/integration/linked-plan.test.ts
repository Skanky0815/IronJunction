import { requireNeighbourPortal } from '../../src/simulation/neighbour-connection';
import { manualService } from '../../src/simulation/operating-runs';
import { expect, it } from 'vitest';
import { levelData } from '../../src/levels/catalog';
import { startStation } from '../../src/simulation/district';
import {
  linkedSchedule,
  linkedRoute,
  departureNumber,
} from '../../src/simulation/linked-plan';
import {
  manualExitPortal,
  serviceEntry,
  serviceExit,
  inboundDirection,
} from '../../src/simulation/service-portals';
import { scheduledDay } from '../../src/simulation/scheduled-plan';
import { stationTimetable } from '../../src/simulation/station-timetable';
import { validateSave } from '../../src/persistence/save';
import { LINE_SLOTS } from '../../src/simulation/district-plan';
import { DAY } from '../../src/simulation/service-day';
import { dayTrains } from '../../src/simulation/timetable-preview';
import { assignTrain } from '../../src/simulation/train-numbers';

it('plant eine gespiegelte Wende mit Rückfahrt zur selben Seite und unveränderten Durchgangslinien', () => {
  const level = levelData('westhafen');
  const timing = level.timing!;
  const passenger = level.timetable.passenger!;
  const platform = level.counter!.platform!;
  const exit = platform.exit;
  platform.exit = 'west';
  level.timetable.passenger = {
    ...passenger,
    calls: [level.id],
    origin: 'grossstadt',
    destination: 'grossstadt',
  };
  try {
    level.timing = { ...timing, directions: { passenger: 'east' } };
    const s = startStation('westhafen');
    const runs = scheduledDay(s).filter(
      (r) => r.service === 'passenger' && !r.counter,
    );
    expect(
      runs.slice(0, 2).map((r) => [r.number, departureNumber(s, r)]),
    ).toEqual([
      [801, 802],
      [803, 804],
    ]);
    const r = runs[0];
    expect(r).toMatchObject({
      entry: 'west-in',
      exit: 'west-out',
      track: 'p3',
    });
    expect(r.departure - r.slot).toBe(LINE_SLOTS.passenger.interval);
    expect(
      stationTimetable(s).rows.some(
        (row) => row.kind === 'planned' && row.train.number === '801 → 802',
      ),
    ).toBe(true);
    expect(s.scheduledRuns!.find((t) => t.service === 'rapid')!.entry).toBe(
      'east-in',
    );
    expect(validateSave(structuredClone(s)).scheduledRuns).toEqual(
      s.scheduledRuns,
    );
    const broken = structuredClone(s);
    broken.scheduledRuns!.find((t) => t.consistId === r.consistId)!.exit =
      'east-out';
    expect(() => validateSave(broken)).toThrow();
  } finally {
    level.timing = timing;
    level.timetable.passenger = passenger;
    platform.exit = exit;
  }
}, 30000);

it('wechselt die Richtung zwischen Trassen und beginnt den Folgetag in der vorgegebenen Richtung', () => {
  const level = levelData('westhafen');
  const timing = level.timing!;
  const passenger = level.timetable.passenger!;
  const platform = level.counter!.platform!;
  const exit = platform.exit;
  platform.exit = 'west';
  level.timetable.passenger = {
    ...passenger,
    calls: [level.id],
    origin: 'grossstadt',
    destination: 'grossstadt',
  };
  try {
    level.timing = { ...timing, direction: 'east' };
    const s = startStation('westhafen');
    const { first, interval } = LINE_SLOTS.rapid;
    const routes = [first, first + interval, first + DAY].map((slot) =>
      linkedRoute(s, 'rapid', slot, 1),
    );
    expect(routes.map((r) => [r.entry, r.exit])).toEqual([
      ['west-in', 'east-out'],
      ['east-in', 'west-out'],
      ['west-in', 'east-out'],
    ]);
    expect(routes[1].number).toBe(routes[0].number + 1);
    expect(routes[2]).toEqual(routes[0]);
    expect(linkedRoute(s, 'special', first, 1).entry).toBe('west-in');
    expect(linkedRoute(s, 'special', first, 2).entry).toBe('east-in');
    const goods = scheduledDay(s).filter((r) => r.service === 'goods');
    expect(goods).toEqual([]);
    const g = s.scheduledRuns!.find((r) => r.service === 'goods')!;
    const c = s.consists.find((x) => x.id === g.consistId)!;
    expect(
      [1, 2]
        .map((visit) => linkedSchedule(s, c, g.service, g.slot, visit))
        .map((r) => r.departure - r.arrival),
    ).toEqual([600, 180]);
  } finally {
    level.timing = timing;
    level.timetable.passenger = passenger;
    platform.exit = exit;
  }
}, 30000);

it('wählt bei mehreren Anschlüssen auf einer Seite den passenden Dienst unabhängig von der Reihenfolge', () => {
  const s = startStation('westhafen');
  const links = levelData('westhafen').links;
  const original = links.connections;
  const base = original.find((c) => c.line.id === 'east-in')!;
  const branch = {
    ...base,
    line: { ...base.line, id: 'zweig' },
    services: ['rapid'] as const,
  };
  try {
    links.connections = [branch, ...original];
    const p = s.network.portals.find((p) => p.id === 'east-in')!;
    s.network.portals.push({ ...p, lineId: 'zweig', id: 'portal-zweig' });
    s.network.lines.push(branch.line);
    for (const order of [original, [...original].reverse()]) {
      links.connections = [...order, branch];
      s.network.portals.reverse();
      expect(serviceEntry(s.network, 'rapid', 'west').id).toBe('portal-zweig');
      expect(serviceEntry(s.network, 'express', 'west').id).toBe('east-in');
      expect(requireNeighbourPortal(s.network, 'rosenburg', 'inbound').id).toBe(
        'east-in',
      );
      expect(serviceExit(s.network, 'rapid', 'east').id).toBe('east-out');
      expect(inboundDirection('rapid', 'portal-zweig', s.network)).toBe('west');
    }
    links.connections = [...original, { ...branch, services: undefined }];
    expect(() => serviceEntry(s.network, 'rapid', 'west')).toThrow(
      /Mehrdeutig/,
    );
  } finally {
    links.connections = original;
  }
}, 30000);

it('verwendet bei östlicher Startfahrt dieselben Zugnummern für Vorschau und Zugmeldung', () => {
  const level = levelData('falkenried');
  const duties = level.duties;
  try {
    level.duties = duties.map((d) =>
      d.kind === 'dispatch' && d.service === 'rapid'
        ? { ...d, direction: 'eastbound' as const }
        : d,
    );
    const s = startStation('falkenried');
    const runs = dayTrains(s)
      .filter((r) => r.service === 'rapid')
      .slice(0, 2);
    expect(runs.map((r) => r.heading)).toEqual(['east', 'west']);
    const c = s.consists.find((c) => c.id === s.rapid!.consistId)!;
    for (const r of runs)
      expect(assignTrain(s, c, 'rapid', r.heading).number).toBe(r.number);
  } finally {
    level.duties = duties;
  }
}, 30000);

it('nutzt bei manueller Rückfahrt ein eigenes Ausfahrgleis auf der Einfahrseite', () => {
  const s = startStation('kleinwalde');
  const { guide } = manualService(s)!;
  const links = levelData('kleinwalde').links;
  const original = links.connections;
  const base = original[0];
  const exit = {
    ...base,
    line: { ...base.line, id: 'rueckfahrt', running: 'outbound' as const },
  };
  const p = s.network.portals.find((p) => p.id === guide.portal)!;
  try {
    links.connections = [
      { ...base, line: { ...base.line, running: 'inbound' } },
      exit,
    ];
    s.network.lines.push(exit.line);
    s.network.portals.push({ ...p, lineId: exit.line.id, id: 'ausfahrt' });
    expect(manualExitPortal(s.network, guide).id).toBe('ausfahrt');
    expect(stationTimetable(s).rows.map((r) => r.at)).toEqual([
      guide.arrival,
      guide.departure,
    ]);
  } finally {
    links.connections = original;
  }
}, 30000);
