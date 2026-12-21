import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand } from '../../src/simulation/engine';
import {
  createGame,
  parkShunterInShed,
} from '../../src/simulation/fixed-timetable';
import { DOOR_SECONDS } from '../../src/simulation/passenger-doors';
import { platformDoorOpening } from '../../src/rendering/compartment-coach-platform';
import { validateSave } from '../../src/persistence/save';
import { runUntil } from '../helpers/scenario';

it('hält die Türen bis zur erteilten Ausfahrt offen und fährt erst nach dem Schließen an', () => {
  const s = createWorld();
  parkShunterInShed(s);
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  applyCommand(s, { type: 'passengerSchedule', enabled: true, interval: 600 });
  runUntil(s, (s) => s.passenger!.phase === 'boarding', 60000);
  const c = s.consists.find((c) => c.id === s.passenger!.consistId)!;
  runUntil(s, (s) => s.passenger!.dwellRemaining === 0);
  expect(platformDoorOpening(s, c.id)).toBe(1);
  runUntil(s, () => c.target !== null);
  expect(c.doorHold).toBeCloseTo(s.time + DOOR_SECONDS, 6);
  const granted = s.time;
  expect(validateSave(structuredClone(s))).toEqual(s);
  runUntil(s, () => c.speed > 0);
  expect(s.time).toBeGreaterThanOrEqual(granted + DOOR_SECONDS - 1e-9);
  expect(platformDoorOpening(s, c.id)).toBe(0);
  runUntil(s, (s) => s.passenger!.phase === 'boarding', 60000);
  expect(c.doorHold).toBeUndefined();
});

it('bucht bei später Ausfahrt die Abfahrt und schließt die Türen vor dem Anfahren', () => {
  const s = createGame();
  delete s.expressGoods;
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  const c = s.consists.find((c) => c.id === s.passenger!.consistId)!;
  runUntil(
    s,
    () =>
      c.train?.number === 803 &&
      s.passenger!.phase === 'departing' &&
      !!c.journey &&
      c.target === null,
    90000,
  );
  const entry = s.timetable.entries.find((e) => e.number === 803)!;
  expect(entry.departure).toBeNull();
  expect(c.doorHold).toBeUndefined();
  runUntil(s, () => c.target !== null);
  expect(entry.departure).toBe(s.time);
  const restored = validateSave(JSON.parse(JSON.stringify(s)));
  const train = restored.consists.find((x) => x.id === c.id)!;
  expect(train.doorHold).toBe(c.doorHold);
  runUntil(restored, () => train.speed > 0);
  expect(restored.time).toBeGreaterThanOrEqual(s.time + DOOR_SECONDS - 1e-8);
  const records = restored.timetable.entries.filter((e) => e.number === 803);
  expect(records).toHaveLength(1);
  expect(records[0].departure).toBe(s.time);
  expect(c.doorHold).toBeCloseTo(s.time + DOOR_SECONDS, 6);
  const granted = s.time;
  runUntil(s, () => c.speed > 0);
  expect(s.time - granted).toBeGreaterThanOrEqual(DOOR_SECONDS - 1e-8);
  expect(entry.departure).toBe(granted);
});
