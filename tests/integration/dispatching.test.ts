import { parkShunterInShed } from '../../src/simulation/fixed-timetable';
import { inboundRun } from '../../src/simulation/line-run';
import { arrivedNow, dueNow, grantOffers } from '../helpers/line-arrival';
import { describe, expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { applyCommand } from '../../src/simulation/engine';
import { requestFreight } from '../../src/simulation/freight';
import { configurePassenger } from '../../src/simulation/passenger';
import { configureThrough } from '../../src/simulation/through';
import { serviceEntry } from '../../src/simulation/service-portals';
import { offstageAt } from '../../src/simulation/portals';
import { consistLength } from '../../src/simulation/track';
import { lineStatus } from '../../src/simulation/line-blocks';
import {
  EAST_ACCESS_LENGTH,
  LINE_LAYOUT,
} from '../../src/simulation/world-line-layout';
import {
  givePrecedence,
  waitingTrains,
} from '../../src/simulation/dispatching';
import { arrivalDelay, nextSlot } from '../../src/simulation/timetable';
import { validateSave } from '../../src/persistence/save';
import { runUntil } from '../helpers/scenario';

function clearWest(mode: 'automatic' | 'manual' = 'automatic') {
  const s = loadingWorld();
  parkShunterInShed(s);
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
  dueNow(s, 'freight');
  dueNow(s, 'passenger');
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
    runUntil(s, (s) => inside(s, 'uebergabe'));
    runUntil(
      s,
      (s) =>
        s.passenger!.completedVisits === 1 && s.freight!.phase === 'waiting',
    );
    expect(validateSave(structuredClone(s))).toEqual(s);
  });

  it('lässt im manuellen Stellwerk den vom Fahrdienstleiter vorgelassenen Zug zuerst ein', () => {
    const s = bothWaiting('manual');
    applyCommand(s, { type: 'givePrecedence', service: 'freight' });
    expect(s.timetable.precedence).toBe(
      waitingTrains(s).find((t) => t.service === 'freight')!.runId,
    );
    expect(waitingTrains(s)[0].service).toBe('freight');
    expect(validateSave(structuredClone(s))).toEqual(s);
    runUntil(
      s,
      (s) =>
        grantOffers(s) || inside(s, 'uebergabe') || inside(s, 'personenzug'),
    );
    expect(inside(s, 'uebergabe')).toBe(true);
    expect(s.timetable.precedence).toBeNull();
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

function goodsFromWest(s: GameState, atEntry = true) {
  configureThrough(s, 'goods', true, 1800);
  const goods = consist(s, 'durchgangsgueterzug');
  const portal = serviceEntry(s.network, 'goods', 'east');
  Object.assign(goods, offstageAt(portal, consistLength(s, goods)));
  s.goods!.direction = 'eastbound';
  if (atEntry) arrivedNow(s, 'goods');
  else dueNow(s, 'goods');
  return s;
}

function holdEastLine(s: GameState) {
  const blocker = s.consists[1];
  const saved = { path: blocker.path, head: blocker.head };
  blocker.path = [{ edgeId: 'approachEast', direction: 1 }];
  blocker.head = LINE_LAYOUT.block - EAST_ACCESS_LENGTH + 400;
  const releaseAt = s.time + 180;
  return (x: GameState) => {
    if (x.time < releaseAt || blocker.path === saved.path) return false;
    Object.assign(blocker, saved);
    return false;
  };
}

describe('Vorrang nur an gemeinsamer Zufahrt', () => {
  it('hält den Dg beim Nachbarn zurück, solange P auf seiner Ausfahrstrecke wartet', () => {
    const s = clearWest();
    configurePassenger(s, true, 1800);
    arrivedNow(s, 'passenger');
    goodsFromWest(s, false);
    const release = holdEastLine(s);
    runUntil(s, (s) => s.goods!.waitReason !== '');
    expect(s.goods!.waitReason).toContain('Gegenzug P 802 kommt aus Lindenau');
    expect(lineStatus(s, 'west').trains).toEqual([]);
    runUntil(
      s,
      (s) =>
        release(s) ||
        inside(s, 'personenzug') ||
        inside(s, 'durchgangsgueterzug'),
    );
    expect(inside(s, 'personenzug')).toBe(true);
    expect(inside(s, 'durchgangsgueterzug')).toBe(false);
    runUntil(
      s,
      (s) =>
        s.goods!.completedVisits === 1 && s.passenger!.completedVisits === 1,
      80000,
    );
    expect(validateSave(structuredClone(s))).toEqual(s);
  });

  it('lässt den Dg im manuellen Stellwerk bis vor das Einfahrsignal vorziehen', () => {
    const s = goodsFromWest(clearWest('manual'));
    runUntil(s, (s) => inside(s, 'durchgangsgueterzug'));
    const goods = consist(s, 'durchgangsgueterzug');
    runUntil(s, () => goods.speed === 0 && goods.status.includes('Signal A'));
    expect(goods.offstage).toBeUndefined();
  });

  it('hält den Dg an derselben Zufahrt hinter dem bevorrechtigten P zurück', () => {
    const s = clearWest();
    configurePassenger(s, true, 1800);
    dueNow(s, 'passenger');
    configureThrough(s, 'goods', true, 1800);
    dueNow(s, 'goods');
    const release = holdEastLine(s);
    runUntil(s, (s) => s.goods!.waitReason !== '');
    expect(s.goods!.waitReason).toMatch(/P 802 hat Vorrang|belegt durch P 802/);
    runUntil(
      s,
      (s) =>
        release(s) ||
        inside(s, 'personenzug') ||
        inside(s, 'durchgangsgueterzug'),
    );
    expect(inside(s, 'personenzug')).toBe(true);
    expect(inside(s, 'durchgangsgueterzug')).toBe(false);
  });

  it('lässt den bereits fahrenden Dg vor dem später fälligen Gegenzug P einfahren', () => {
    const s = goodsFromWest(clearWest());
    configurePassenger(s, true, 1800);
    dueNow(s, 'passenger');
    runUntil(s, (s) => s.passenger!.waitReason !== '');
    expect(s.passenger!.waitReason).toMatch(
      /Dg 6701|Durchgangsgüterzug|G 8\.1/,
    );
    runUntil(
      s,
      (s) => inside(s, 'personenzug') || inside(s, 'durchgangsgueterzug'),
    );
    expect(inside(s, 'durchgangsgueterzug')).toBe(true);
    runUntil(
      s,
      (s) =>
        s.goods!.completedVisits >= 1 && s.passenger!.completedVisits === 1,
      100000,
    );
  });
});

describe('Zugmeldebuch', () => {
  it('schreibt Soll- und Ist-Zeiten des Personenzugs mit Verspätung', () => {
    const s = clearWest();
    configurePassenger(s, true, 1800);
    const due = s.passenger!.nextDue;
    const c = consist(s, 'personenzug');
    const run = inboundRun(s, c, c.offstage!).seconds;
    runUntil(s, (s) => s.passenger!.completedVisits === 1);
    const [entry] = s.timetable.entries;
    expect(entry).toMatchObject({
      service: 'passenger',
      number: 802,
      category: 'P',
      plannedArrival: due + run + 300,
      plannedDeparture: due + run + 420,
    });
    expect(entry.arrival).not.toBeNull();
    expect(entry.departure!).toBeGreaterThanOrEqual(entry.arrival! + 120);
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
