import { loadingWorld } from '../../src/test-levels/loading-world';
import { describe, expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { parkShunterInShed } from '../../src/simulation/fixed-timetable';
import { configurePassenger } from '../../src/simulation/passenger';
import { configureThrough } from '../../src/simulation/through';
import { consistLength, occupancy } from '../../src/simulation/track';
import { lineStatus } from '../../src/simulation/line-blocks';
import {
  sectionLength,
  sectionsOf,
  virtualLength,
} from '../../src/simulation/virtual-line';
import { validateSave } from '../../src/persistence/save';
import { runUntil } from '../helpers/scenario';
import { dueNow } from '../helpers/line-arrival';
import {
  EAST_ACCESS_LENGTH,
  LINE_LAYOUT,
} from '../../src/simulation/world-line-layout';

const BK = LINE_LAYOUT.block - EAST_ACCESS_LENGTH;

function station(mode: 'automatic' | 'manual' = 'automatic') {
  const s = createWorld();
  parkShunterInShed(s);
  applyCommand(s, { type: 'interlockingMode', mode });
  return s;
}

const consist = (s: GameState, id: string) =>
  s.consists.find((c) => c.id === id)!;
const east = (s: GameState) => s.lineBlocks.find((l) => l.id === 'east')!;
const onEast = (s: GameState, id: string) =>
  east(s).trains.find((t) => t.consistId === id);

function followers() {
  const s = station();
  configurePassenger(s, true, 1800);
  configureThrough(s, 'goods', true, 1800);
  dueNow(s, 'passenger');
  dueNow(s, 'goods');
  return s;
}

function blockEntry(s: GameState) {
  const blocker = s.consists[1];
  const saved = { path: blocker.path, head: blocker.head };
  blocker.path = [{ edgeId: 'approachEast', direction: 1 }];
  blocker.head = BK + 400;
  return () => Object.assign(blocker, saved);
}

function noSharedSection(s: GameState) {
  const line = east(s);
  const taken = line.trains.flatMap((t) => sectionsOf(s, 'east', t));
  expect(new Set(taken).size).toBe(taken.length);
}

function noOverlaps(s: GameState) {
  const parts = occupancy(s);
  for (const a of parts)
    for (const b of parts)
      if (a.consistId !== b.consistId && a.edgeId === b.edgeId)
        expect(a.high <= b.low + 1e-6 || b.high <= a.low + 1e-6).toBe(true);
}

describe('Folgezüge auf der Außenstrecke', () => {
  it('lässt den Dg hinter dem P abfahren, sobald dieser den ersten Abschnitt geräumt hat', () => {
    const s = followers();
    runUntil(s, (s) => !!onEast(s, 'personenzug'));
    expect(onEast(s, 'durchgangsgueterzug')).toBeUndefined();
    runUntil(s, (s) => !!onEast(s, 'durchgangsgueterzug'), 20000);
    const p = onEast(s, 'personenzug')!;
    const tail = p.position - consistLength(s, consist(s, 'personenzug'));
    expect(tail).toBeGreaterThanOrEqual(sectionLength(s, 'east') - 1e-6);
    expect(p.position).toBeLessThan(virtualLength(s, 'east'));
    expect(consist(s, 'personenzug').offstage).toBe('east');
    for (let i = 0; i < 20 * 600; i++) {
      tick(s);
      noSharedSection(s);
      noOverlaps(s);
    }
    runUntil(s, (s) => s.goods!.phase !== 'scheduled', 40000);
    expect(
      s.passenger!.phase !== 'scheduled' || s.passenger!.completedVisits > 0,
    ).toBe(true);
  });

  it('staut sich geordnet vor der gesperrten Einfahrt und löst sich nach Freigabe auf', () => {
    const s = followers();
    runUntil(s, (x) => east(x).trains.length === 2, 20000);
    const release = blockEntry(s);
    runUntil(
      s,
      (s) =>
        onEast(s, 'personenzug')?.position === virtualLength(s, 'east') &&
        onEast(s, 'durchgangsgueterzug')?.speed === 0,
      40000,
    );
    const goods = onEast(s, 'durchgangsgueterzug')!;
    expect(goods.position).toBeLessThanOrEqual(
      2 * sectionLength(s, 'east') + 1e-6,
    );
    noSharedSection(s);
    expect(lineStatus(s, 'east').state).toBe('occupied');
    applyCommand(s, {
      type: 'requestLinePermission',
      lineId: 'east',
      direction: 'outbound',
    });
    expect(s.events.at(-1)?.kind).toBe('warning');
    expect(lineStatus(s, 'east').direction).toBe('inbound');
    const loaded = validateSave(JSON.parse(JSON.stringify(s)));
    expect(east(loaded).trains).toEqual(east(s).trains);
    release();
    runUntil(s, (s) => !consist(s, 'personenzug').offstage, 4000);
    expect(consist(s, 'durchgangsgueterzug').offstage).toBe('east');
    runUntil(s, (s) => !consist(s, 'durchgangsgueterzug').offstage, 40000);
    expect(east(s).trains).toEqual([]);
  });

  it('setzt eine geladene Folgefahrt identisch fort', () => {
    const s = followers();
    runUntil(s, (s) => east(s).trains.length === 2, 20000);
    const loaded = validateSave(JSON.parse(JSON.stringify(s)));
    for (let i = 0; i < 20 * 120; i++) {
      tick(s);
      tick(loaded);
    }
    expect(east(loaded).trains).toEqual(east(s).trains);
    expect(loaded.passenger).toEqual(s.passenger);
  });

  it('führt die eigene Übergabe nach Lindenau über dieselben Abschnitte', () => {
    const s = loadingWorld();
    applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
    applyCommand(s, {
      type: 'departTransfer',
      consistId: s.consists[0].id,
      neighbourId: 'lindenau',
    });
    runUntil(s, (s) => s.transfers.trips[0]?.phase === 'departed', 200000);
    const own = s.consists[0].id;
    expect(onEast(s, own)?.direction).toBe('outbound');
    expect(lineStatus(s, 'east').direction).toBe('outbound');
    configurePassenger(s, true, 1800);
    dueNow(s, 'passenger');
    for (let i = 0; i < 200; i++) tick(s);
    expect(s.passenger!.waitReason).toContain('Gegenzug');
    expect(onEast(s, 'personenzug')).toBeUndefined();
    runUntil(s, (s) => s.transfers.trips[0]?.phase === 'arrived', 40000);
    runUntil(s, (s) => !!onEast(s, 'personenzug'), 2000);
  });
});

describe('Zustimmung zum Zugversand im manuellen Stellwerk', () => {
  function offered() {
    const s = station('manual');
    configurePassenger(s, true, 1800);
    dueNow(s, 'passenger');
    runUntil(s, (s) => east(s).offers.length > 0, 200);
    return s;
  }

  const offerCalls = (s: GameState) =>
    s.events.filter((e) => e.radio?.line?.id === 'train-offer');

  it('fragt einmal an und lässt den Zug ohne Zustimmung beim Nachbarn', () => {
    const s = offered();
    expect(offerCalls(s)).toHaveLength(1);
    expect(offerCalls(s)[0].message).toContain(
      'Kann ich P 802 zu dir schicken?',
    );
    applyCommand(s, { type: 'pause' });
    applyCommand(s, { type: 'pause' });
    applyCommand(s, { type: 'speed', speed: 8 });
    const loaded = validateSave(JSON.parse(JSON.stringify(s)));
    for (let i = 0; i < 20 * 300; i++) tick(loaded);
    expect(offerCalls(loaded)).toHaveLength(1);
    expect(east(loaded).offers).toEqual([
      { consistId: 'personenzug', granted: false },
    ]);
    expect(east(loaded).trains).toEqual([]);
    expect(loaded.passenger!.waitReason).toContain('Zustimmung');
  });

  it('lässt den Zug nach Zustimmung bei freier Strecke abfahren', () => {
    const s = offered();
    applyCommand(s, { type: 'grantDispatch', consistId: 'personenzug' });
    expect(s.events.at(-1)?.message).toContain('Zustimmung erteilt');
    runUntil(s, (s) => !!onEast(s, 'personenzug'), 200);
    expect(east(s).offers).toEqual([]);
    expect(consist(s, 'personenzug').offstage).toBe('east');
  });

  it('hebt mit der Zustimmung keine Sicherung auf', () => {
    const s = offered();
    east(s).direction = 'outbound';
    const other = s.consists[1];
    east(s).trains.push({
      consistId: other.id,
      direction: 'outbound',
      position: 2000,
      speed: 0,
    });
    east(s).accepted.push(other.id);
    other.offstage = 'east';
    applyCommand(s, { type: 'grantDispatch', consistId: 'personenzug' });
    for (let i = 0; i < 200; i++) tick(s);
    expect(onEast(s, 'personenzug')).toBeUndefined();
    expect(s.passenger!.waitReason).toContain('Gegenzug');
    expect(lineStatus(s, 'east').direction).toBe('outbound');
  });

  it('verlangt im automatischen Stellwerk keine Zustimmung', () => {
    const s = station();
    configurePassenger(s, true, 1800);
    dueNow(s, 'passenger');
    runUntil(s, (s) => !!onEast(s, 'personenzug'), 200);
    expect(east(s).offers).toEqual([]);
    expect(offerCalls(s)).toHaveLength(0);
  });
});
