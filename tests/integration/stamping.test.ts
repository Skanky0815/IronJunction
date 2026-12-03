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
