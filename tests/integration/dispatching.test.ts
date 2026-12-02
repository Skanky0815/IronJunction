import { describe, expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { createWorld } from '../../src/simulation/world';
import { applyCommand } from '../../src/simulation/engine';
import { requestFreight } from '../../src/simulation/freight';
import { configurePassenger } from '../../src/simulation/passenger';
import {
  givePrecedence,
  waitingTrains,
} from '../../src/simulation/dispatching';
import { arrivalDelay, nextSlot } from '../../src/simulation/timetable';
import { validateSave } from '../../src/persistence/save';
import { runCommands, runUntil } from '../helpers/scenario';

function clearWest(mode: 'automatic' | 'manual' = 'automatic') {
  const s = createWorld();
  runCommands(s, [
    { type: 'reverse', consistId: 'c1' },
    { type: 'switch', switchId: 'W07' },
    {
      type: 'move',
      consistId: 'c1',
      edgeId: 'depot',
      distance: s.network.edges.depot.geometry.length - 20,
    },
  ]);
  runUntil(s, (s) => s.consists[0].target === null);
  applyCommand(s, { type: 'releaseRoute', routeId: 'F-c1' });
  applyCommand(s, { type: 'interlockingMode', mode });
  return s;
}

const consist = (s: GameState, id: string) =>
  s.consists.find((c) => c.id === id)!;
const inside = (s: GameState, id: string) => !consist(s, id).offstage;

function bothWaiting(mode: 'automatic' | 'manual' = 'automatic') {
  const s = clearWest(mode);
  requestFreight(s);
  configurePassenger(s, true, 1800);
  return s;
}

describe('Zugfolge nach Rangordnung', () => {
  it('lässt den Personenzug vor der gleichzeitig wartenden Übergabe einfahren', () => {
    const s = bothWaiting();
    expect(waitingTrains(s).map((t) => t.service)).toEqual([
      'passenger',
      'freight',
    ]);
    runUntil(s, (s) => inside(s, 'personenzug') || inside(s, 'uebergabe'));
    expect(inside(s, 'personenzug')).toBe(true);
    expect(inside(s, 'uebergabe')).toBe(false);
    runUntil(s, (s) => /P 802/.test(s.freight!.waitReason));
    expect(s.freight!.waitReason).toBe(
      'Gemeinsame Gleise mit P 802 (Gleis 1 · Durchfahrt, Westliche Zufahrt).',
    );
    runUntil(s, (s) => inside(s, 'uebergabe'));
    expect(
      s.passenger!.completedVisits === 1 || s.passenger!.phase === 'departing',
    ).toBe(true);
    expect(validateSave(structuredClone(s))).toEqual(s);
  });

  it('lässt im manuellen Stellwerk den vom Fahrdienstleiter vorgelassenen Zug zuerst ein', () => {
    const s = bothWaiting('manual');
    applyCommand(s, { type: 'givePrecedence', service: 'freight' });
    expect(s.timetable.precedence).toBe('freight');
    expect(waitingTrains(s)[0].service).toBe('freight');
    expect(validateSave(structuredClone(s))).toEqual(s);
    runUntil(s, (s) => inside(s, 'uebergabe') || inside(s, 'personenzug'));
    expect(inside(s, 'uebergabe')).toBe(true);
    expect(s.timetable.precedence).toBeNull();
    runUntil(s, (s) => /Üb 44002/.test(s.passenger!.waitReason));
    expect(s.passenger!.waitReason).toMatch(
      /^Gemeinsame Gleise mit Üb 44002 \(/,
    );
  });

  it('erlaubt das Vorlassen nur im manuellen Stellwerk und nur für wartende Züge', () => {
    const s = bothWaiting();
    expect(() => givePrecedence(s, 'freight')).toThrow('manuellen Stellwerk');
    applyCommand(s, { type: 'interlockingMode', mode: 'manual' });
    expect(() => givePrecedence(s, 'freight')).not.toThrow();
    const fresh = clearWest('manual');
    expect(() => givePrecedence(fresh, 'passenger')).toThrow('wartet nicht');
  });

  it('reiht einen um mehr als zehn Minuten verspäteten Zug hinter pünktliche ein', () => {
    const s = bothWaiting();
    s.passenger!.nextDue = s.time - 1200;
    s.passenger!.availableAt = s.time - 1200;
    const order = waitingTrains(s);
    expect(order.map((t) => [t.service, t.late])).toEqual([
      ['freight', false],
      ['passenger', true],
    ]);
    runUntil(s, (s) => inside(s, 'personenzug') || inside(s, 'uebergabe'));
    expect(inside(s, 'uebergabe')).toBe(true);
  });
});

describe('Zugmeldebuch', () => {
  it('schreibt Soll- und Ist-Zeiten des Personenzugs mit Verspätung', () => {
    const s = clearWest();
    configurePassenger(s, true, 1800);
    const due = s.passenger!.nextDue;
    runUntil(s, (s) => s.passenger!.completedVisits === 1);
    const [entry] = s.timetable.entries;
    expect(entry).toMatchObject({
      service: 'passenger',
      number: 802,
      category: 'P',
      plannedArrival: due + 300,
      plannedDeparture: due + 360,
    });
    expect(entry.arrival).not.toBeNull();
    expect(entry.departure!).toBeGreaterThanOrEqual(entry.arrival! + 60);
    expect(arrivalDelay(entry, s.time)).toBe(
      Math.max(0, entry.arrival! - entry.plannedArrival!),
    );
    expect(s.passenger!.nextDue).toBe(due + 1800);
  });

  it('führt Übergabe hinein und Abholzug als eigene Einträge', () => {
    const s = clearWest();
    requestFreight(s);
    runUntil(s, (s) => s.freight!.phase === 'waiting');
    expect(s.timetable.entries).toEqual([
      expect.objectContaining({
        number: 44002,
        category: 'Üb',
        plannedDeparture: null,
        departure: null,
      }),
    ]);
    expect(s.timetable.entries[0].arrival).not.toBeNull();
  });

  it('überspringt ausgefallene Fahrplanlagen statt sie nachzuholen', () => {
    expect(nextSlot(1000, 600, 1000)).toBe(1600);
    expect(nextSlot(1000, 600, 1599)).toBe(1600);
    expect(nextSlot(1000, 600, 2900)).toBe(3400);
  });

  it('verwirft ein manipuliertes Zugmeldebuch', () => {
    const s = clearWest();
    configurePassenger(s, true, 1800);
    runUntil(s, (s) => s.passenger!.phase === 'boarding');
    expect(validateSave(structuredClone(s))).toEqual(s);
    const wrongNumber = structuredClone(s);
    wrongNumber.timetable.entries[0].number = 9999;
    expect(() => validateSave(wrongNumber)).toThrow('Zugmeldebuch');
    const future = structuredClone(s);
    future.timetable.entries[0].arrival = s.time + 100;
    expect(() => validateSave(future)).toThrow('Zugmeldebuch');
    const precedence = structuredClone(s);
    precedence.timetable.precedence = 'freight';
    expect(() => validateSave(precedence)).toThrow('Zugmeldebuch');
  });
});
