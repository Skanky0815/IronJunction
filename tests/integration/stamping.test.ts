import { westhafen } from '../../src/simulation/westhafen';
import { stationTimetable } from '../../src/simulation/station-timetable';
import { expect, it } from 'vitest';
import { applyCommand, tick } from '../../src/simulation/engine';
import { createGame } from '../../src/simulation/fixed-timetable';
import { stampable } from '../../src/simulation/timetable';
import { validateSave } from '../../src/persistence/save';

it('lässt den Spieler einen Zug erst nach der Abfahrt stempeln', () => {
  const s = createGame();
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  for (let i = 0; i < 80000 && !s.timetable.entries[0]; i++) tick(s);
  const entry = s.timetable.entries[0];
  expect(stampable(s, entry)).toBe(false);
  applyCommand(s, {
    type: 'stampTrain',
    service: entry.service,
    number: entry.number,
  });
  expect(entry.stamped).toBeNull();
  expect(s.events.at(-1)!.message).toContain('verlassen');
  for (let i = 0; i < 120000 && entry.departure === null; i++) tick(s);
  expect(entry.departure).not.toBeNull();
  expect(stampable(s, entry)).toBe(true);
  applyCommand(s, {
    type: 'stampTrain',
    service: entry.service,
    number: entry.number,
  });
  expect(entry.stamped).toBe(s.time);
  expect(validateSave(s)).toEqual(s);
  const forged = structuredClone(s);
  forged.timetable.entries[0].stamped = entry.departure! - 60;
  expect(() => validateSave(forged)).toThrow('Zugmeldebuch');
});

it('rechnet die Wende auf P3 nach der Abfahrt genau einmal als P 803 ab', () => {
  const s = westhafen();
  s.interlockingMode = 'automatic';
  const r = s.scheduledRuns![0];
  s.time = r.due - 1;
  s.paused = false;
  for (let i = 0; i < 65000 && !s.timetable.entries.length; i++) tick(s);
  const entry = s.timetable.entries[0];
  expect(entry).toMatchObject({
    service: 'passenger',
    number: 803,
    arrival: r.arrivals[r.slot],
    departure: r.actual[r.slot],
    stamped: null,
  });
  expect(entry.departure).toBeGreaterThanOrEqual(r.departure);
  const rows = stationTimetable(s).rows;
  expect(
    rows.filter(
      (x) =>
        x.kind === 'planned' &&
        x.train.entry === entry &&
        x.train.number === '802 → 803',
    ),
  ).toHaveLength(1);
  const cmd = {
    type: 'stampTrain',
    service: 'passenger',
    number: 803,
  } as const;
  const initial = s.ledger.balance;
  applyCommand(s, cmd);
  expect(entry.stamped).toBe(s.time);
  const paid = s.ledger.balance;
  expect(paid).toBeGreaterThan(initial);
  applyCommand(s, cmd);
  expect(s.ledger.balance).toBe(paid);
  expect(validateSave(s).timetable.entries[0]).toEqual(entry);
}, 60000);
