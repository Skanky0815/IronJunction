import { LOADING_START } from '../../src/test-levels/loading-world';
import { grantOffers } from '../helpers/line-arrival';
import { describe, expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { createGame } from '../../src/simulation/fixed-timetable';
import { applyCommand, tick } from '../../src/simulation/engine';
import { validateSave } from '../../src/persistence/save';
import { occupancy } from '../../src/simulation/track';
import { EMERGENCY_CLEARANCE_PRICE } from '../../src/simulation/prices';
import { dayEndBlockers } from '../../src/simulation/day-end';
import { REGULAR_SERVICES } from '../../src/simulation/day-end-services';
import { DAY } from '../../src/simulation/service-day';
import { requestFreight } from '../../src/simulation/freight';

const HOUR = 3600;

function placedOnce(s: GameState) {
  const placed = s.consists.flatMap((c) => c.vehicleIds);
  expect(placed.toSorted()).toEqual(Object.keys(s.vehicles).toSorted());
}

function noOverlaps(s: GameState) {
  const parts = occupancy(s);
  for (const a of parts)
    for (const b of parts)
      if (a !== b && a.consistId !== b.consistId && a.edgeId === b.edgeId)
        expect(a.high <= b.low + 1e-6 || b.high <= a.low + 1e-6).toBe(true);
}

function busyStation() {
  const s = createGame();
  for (let i = 0; i < 20 * 3 * HOUR; i++) {
    tick(s);
    grantOffers(s);
    if (i % 200 === 0 && dayEndBlockers(s).length >= 2) break;
  }
  expect(dayEndBlockers(s).length).toBeGreaterThanOrEqual(2);
  return s;
}

function serviceConsistIds(s: GameState) {
  return REGULAR_SERVICES.flatMap((k) => (s[k] ? [s[k].consistId] : []));
}

function ownPositions(s: GameState) {
  const services = [...serviceConsistIds(s), s.freight?.consistId];
  return s.consists
    .filter((c) => !c.offstage && !services.includes(c.id))
    .map((c) => ({ id: c.id, head: c.head, path: c.path }));
}

describe('Noträumung', () => {
  it('nimmt die Dienstzüge zurück, bucht den Preis und springt auf den nächsten Morgen', () => {
    const s = busyStation();
    const day = Math.floor(s.time / DAY);
    const balance = s.ledger.balance;
    const own = ownPositions(s);
    const vehicles = Object.keys(s.vehicles).length;
    applyCommand(s, { type: 'emergencyClearance' });
    expect(s.time).toBe((day + 1) * DAY + 8 * HOUR);
    expect(
      s.ledger.entries.filter((e) => e.text === 'Noträumung des Bahnhofs'),
    ).toEqual([
      expect.objectContaining({
        category: 'Strafen',
        amount: -EMERGENCY_CLEARANCE_PRICE,
      }),
    ]);
    expect(s.ledger.balance).toBeLessThan(balance - EMERGENCY_CLEARANCE_PRICE);
    const notice = s.events.find(
      (e) => e.radio?.speaker === 'albrecht-von-hagen',
    );
    expect(notice?.message).toContain('Noträumung');
    for (const id of serviceConsistIds(s))
      expect(s.consists.find((c) => c.id === id)!.offstage).toBeTruthy();
    for (const k of REGULAR_SERVICES)
      if (s[k]) expect(s[k].phase).toBe('scheduled');
    expect(s.reservations).toEqual([]);
    expect(s.preparedRoutes).toEqual([]);
    expect(dayEndBlockers(s)).toEqual([]);
    expect(ownPositions(s)).toEqual(own);
    expect(Object.keys(s.vehicles)).toHaveLength(vehicles);
    placedOnce(s);
    expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });

  it('lässt den Betrieb danach weiterlaufen und auch nach dem Laden erneut räumen', () => {
    const s = busyStation();
    applyCommand(s, { type: 'emergencyClearance' });
    applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
    const visits = s.express!.completedVisits;
    for (let i = 0; i < 20 * 2 * HOUR; i++) {
      tick(s);
      if (i % 100 === 0) noOverlaps(s);
    }
    expect(s.express!.completedVisits).toBeGreaterThan(visits);
    const loaded = validateSave(JSON.parse(JSON.stringify(s)));
    const morning = loaded.time;
    applyCommand(loaded, { type: 'emergencyClearance' });
    expect(loaded.time).toBe((Math.floor(morning / DAY) + 1) * DAY + 8 * HOUR);
    expect(
      loaded.ledger.entries.filter((e) => e.text === 'Noträumung des Bahnhofs'),
    ).toHaveLength(2);
    placedOnce(loaded);
  });
});

describe('Noträumung in beliebigen Betriebszuständen', () => {
  it('hinterlässt in jedem Zustand eines vollen Betriebstags einen gültigen Spielstand', () => {
    const s = createGame();
    applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
    s.time = LOADING_START;
    requestFreight(s);
    const phases = new Set<string>();
    const covered = () => phases.has('pwBypass') && phases.size >= 5;
    for (let i = 1; i <= 20 * 6 * HOUR && !covered(); i++) {
      tick(s);
      if (i % (20 * 60) || phases.has(s.freight!.phase)) continue;
      phases.add(s.freight!.phase);
      const copy = structuredClone(s);
      applyCommand(copy, { type: 'emergencyClearance' });
      expect(copy.events.at(-1)?.message).toContain('Dienstbeginn');
      expect(dayEndBlockers(copy)).toEqual([]);
      placedOnce(copy);
      noOverlaps(copy);
      expect(validateSave(JSON.parse(JSON.stringify(copy)))).toEqual(copy);
    }
    expect(covered()).toBe(true);
  });
});
