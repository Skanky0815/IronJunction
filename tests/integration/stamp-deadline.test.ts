import { describe, expect, it } from 'vitest';
import type { GameState, TimetableEntry } from '../../src/shared/types';
import { applyCommand, tick } from '../../src/simulation/engine';
import { stationKeys } from '../../src/shared/district';
import { startStation } from '../../src/simulation/district';
import { createWorld } from '../../src/simulation/world';
import { validateSave } from '../../src/persistence/save';
import { changeServiceDay } from '../../src/simulation/day-end';
import { TRAIN_FEE } from '../../src/simulation/prices';
import {
  STAMP_FORGOTTEN,
  STAMP_FORGOTTEN_FINE,
  STAMP_GRACE,
  STAMP_LATE_FINE,
  tickStamping,
} from '../../src/simulation/stamp-deadline';

const NUMBER = 3301;
const stamp = { type: 'stampTrain', service: 'passenger', number: NUMBER };

function train(s: GameState, departedAgo: number | null): TimetableEntry {
  const departure = departedAgo === null ? null : s.time - departedAgo,
    planned = departure ?? s.time;
  const entry: TimetableEntry = {
    service: 'passenger',
    number: NUMBER,
    category: 'P',
    plannedArrival: planned - 120,
    plannedDeparture: planned,
    arrival: planned - 120,
    departure,
    stamped: null,
    stampable: null,
    stampPenalty: null,
  };
  s.timetable.entries.push(entry);
  return entry;
}

const fines = (s: GameState) =>
  s.ledger.entries.filter((e) => e.category === 'Strafen');
const fees = (s: GameState) =>
  s.ledger.entries.filter((e) => e.category === 'Zugleistung');
const inspector = (s: GameState) =>
  s.events.filter((e) => e.radio?.speaker === 'albrecht-von-hagen');

describe('Abstempeln mit Frist', () => {
  it('kostet nichts bis zum Ende der Frist', () => {
    const s = createWorld();
    const entry = train(s, STAMP_GRACE);
    tickStamping(s);
    expect(entry.stampable).toBe(entry.departure);
    applyCommand(s, stamp as never);
    expect(fines(s)).toEqual([]);
    expect(fees(s)).toHaveLength(1);
    expect(entry.stampPenalty).toBeNull();
  });

  it('bucht für verspätetes Stempeln genau eine kleine Strafe', () => {
    const s = createWorld();
    const entry = train(s, STAMP_GRACE + 1);
    applyCommand(s, stamp as never);
    applyCommand(s, stamp as never);
    expect(fines(s)).toEqual([
      expect.objectContaining({
        amount: -STAMP_LATE_FINE,
        text: `P ${NUMBER} · verspätet abgestempelt`,
      }),
    ]);
    expect(fees(s)[0].amount).toBe(TRAIN_FEE.passenger);
    expect(entry.stampPenalty).toBe('late');
    expect(inspector(s)).toHaveLength(1);
    expect(inspector(s)[0].radio?.line?.vars).toMatchObject({
      code: 'stamp-late',
      turn: '0',
    });
  });

  it('lässt Albrecht verspätete Stempel in jeder Station kommentieren', () => {
    for (const id of stationKeys) {
      const s = startStation(id, false);
      train(s, STAMP_GRACE + 1);
      applyCommand(s, stamp as never);
      expect(inspector(s), id).toHaveLength(1);
    }
  });

  it('bucht vergessene Züge einmal und Albrecht meldet sich', () => {
    const s = createWorld();
    const entry = train(s, STAMP_FORGOTTEN - 1);
    tickStamping(s);
    expect(fines(s)).toEqual([]);
    s.time += 1;
    tickStamping(s);
    tickStamping(s);
    expect(fines(s)).toEqual([
      expect.objectContaining({
        amount: -STAMP_FORGOTTEN_FINE,
        text: `P ${NUMBER} · Abstempeln vergessen`,
      }),
    ]);
    expect(inspector(s)).toHaveLength(1);
    expect(inspector(s)[0].radio?.line).toEqual(
      expect.objectContaining({ id: 'fine' }),
    );
    applyCommand(s, stamp as never);
    expect(fines(s)).toHaveLength(1);
    expect(fees(s)).toHaveLength(1);
    expect(entry.stampPenalty).toBe('forgotten');
  });

  it('wartet mit der Frist, bis der Zug stempelbar ist', () => {
    const s = createWorld();
    const entry = train(s, null);
    const consist = s.consists[0];
    consist.train = { number: NUMBER, category: 'P' } as never;
    s.time += 3 * STAMP_FORGOTTEN;
    tickStamping(s);
    expect(entry.stampable).toBeNull();
    expect(fines(s)).toEqual([]);
    delete consist.train;
    tickStamping(s);
    expect(entry.stampable).toBe(s.time);
  });

  it('wertet offene Stempel beim Dienstende als vergessen', () => {
    const s = createWorld();
    train(s, 60);
    const before = s.time;
    changeServiceDay(s);
    const fine = fines(s);
    expect(fine).toHaveLength(1);
    expect(fine[0].time).toBe(before);
    for (let i = 0; i < 20; i++) tick(s);
    expect(fines(s)).toHaveLength(1);
  });

  it('behält Frist und Strafe über Speichern und Laden', () => {
    const s = createWorld();
    train(s, STAMP_FORGOTTEN);
    tickStamping(s);
    const loaded = validateSave(structuredClone(s));
    expect(loaded.timetable.entries.at(-1)).toEqual(
      expect.objectContaining({ stampPenalty: 'forgotten' }),
    );
    tickStamping(loaded);
    applyCommand(loaded, stamp as never);
    expect(fines(loaded)).toHaveLength(1);
    const forged = structuredClone(s);
    forged.timetable.entries.at(-1)!.stampPenalty = 'lost' as never;
    expect(() => validateSave(forged)).toThrow('Zugmeldebuch');
  });
});
