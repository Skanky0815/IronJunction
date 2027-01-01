import { it, expect } from 'vitest';
import { startStation } from '../../src/simulation/district';
import { stationKeys } from '../../src/shared/district';
import { storedState } from '../../src/persistence/save-store';
import { validateSave } from '../../src/persistence/save';
import { tick } from '../../src/simulation/engine';
import { turnTable, tickTable } from '../../src/simulation/turntable';
import { lineLength } from '../../src/simulation/line-run';
import { createWorld } from '../../src/simulation/world';
import {
  parkShunterInShed,
  startTimetable,
} from '../../src/simulation/fixed-timetable';
import { announceExpressGoods } from '../../src/simulation/express-goods';

it.each(stationKeys)(
  'startet und lädt nur %s',
  (id) => {
    const s = startStation(id);
    expect(s.levelId).toBe(id);
    expect(s.paused).toBe(true);
    expect(s).not.toHaveProperty('neighbours');
    expect(s).not.toHaveProperty('district');
    expect(s.network.portals.length).toBeGreaterThan(0);
    for (const p of s.network.portals) {
      expect(p.link.kind).toBe('virtual');
      expect(lineLength(s.network, p.id)).toBeGreaterThan(0);
    }
    const restored = validateSave(storedState(s));
    expect(restored.levelId).toBe(id);
    expect(restored.vehicles).toEqual(s.vehicles);
    expect(restored.consists).toEqual(s.consists);
    expect(restored.economy).toEqual(s.economy);
  },
  30000,
);
it('behält Falkenrieds Startzustand und Fahrplan', () => {
  const expected = createWorld();
  parkShunterInShed(expected);
  startTimetable(expected);
  announceExpressGoods(expected);
  expected.paused = true;
  const s = startStation('falkenried');
  expect(s).toEqual(expected);
  expect(s.consists.find((c) => c.id === 'c1')?.path[0].edgeId).toBe('shed');
  expect(s.passenger?.nextDue).toBe(29700);
  expect(s.scheduledRuns).toBeUndefined();
}, 30000);
it('isoliert die Hafenflotte und die virtuellen Nachbarn', () => {
  const s = startStation('westhafen');
  expect(s.vehicles['hafen-t16'].model).toBe('Preußische T 16.1');
  expect(s.vehicles['lok-01']).toBeUndefined();
  expect(s.economy.industries.map((i) => i.id).sort()).toEqual([
    'bw',
    'f1',
    'f2',
    'falkenried',
    'g4',
    'grossstadt',
    'k1',
    'k2',
    'l1',
  ]);
  expect(
    s.network.portals
      .map((p) => p.link.kind === 'virtual' && p.link.neighbourId)
      .sort(),
  ).toEqual([
    'falkenried',
    'grossstadt',
    'grossstadt',
    'rosenburg',
    'rosenburg',
  ]);
  expect(() =>
    validateSave({ ...storedState(s), levelId: 'kleinwalde' }),
  ).toThrow();
  expect(() =>
    validateSave({ ...storedState(s), levelId: 'unknown' }),
  ).toThrow();
  turnTable(s, { stall: 5 });
  tickTable(s, 1);
  const resumed = validateSave(storedState(s));
  expect(resumed.network.edges.table.to).toBe('rotorB');
  tickTable(resumed, 11);
  expect(resumed.network.edges.table.to).toBe('bay5');
  expect(startStation('westhafen', false).network.edges.table.to).toBe('bay3');
}, 30000);
it('lässt P 802 von der virtuellen Gegenstelle einfahren', () => {
  const s = startStation('westhafen');
  s.interlockingMode = 'automatic';
  s.paused = false;
  const run = s.scheduledRuns![0];
  for (let i = 0; i < 20 * 2700 && !run.arrivals[run.slot]; i++) tick(s);
  expect(run.arrivals[run.slot]).toBeDefined();
  expect(validateSave(storedState(s)).levelId).toBe('westhafen');
}, 60000);

it.each(stationKeys)(
  'startet %s auch ohne feste Zugdienste',
  (id) => {
    const s = startStation(id, false);
    expect(s.passenger).toBeUndefined();
    expect(s.scheduledRuns).toBeUndefined();
    expect(validateSave(storedState(s)).levelId).toBe(id);
  },
  30000,
);
