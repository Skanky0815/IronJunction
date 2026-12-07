import { describe, expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import {
  createGame,
  FIXED_TIMETABLE,
} from '../../src/simulation/fixed-timetable';
import { applyCommand, tick } from '../../src/simulation/engine';
import { validateSave } from '../../src/persistence/save';
import { occupancy } from '../../src/simulation/track';
import { tickProduction } from '../../src/simulation/economy-production';
import { openSeconds } from '../../src/simulation/night-production';
import { NIGHT_FEE } from '../../src/simulation/prices';
import { nightFee, dayEndBlockers } from '../../src/simulation/day-end';
import { throughWagonIds } from '../../src/simulation/through-fleet';
import { specialGap } from '../../src/simulation/special-trains';
import { arrivalDelay } from '../../src/simulation/timetable';
import { DAY } from '../../src/simulation/service-day';
import { runUntil } from '../helpers/scenario';

const HOUR = 3600;
const NEXT_MORNING = DAY + 8 * HOUR;

function evening(s = createGame()) {
  s.time = 21 * HOUR;
  return s;
}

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

describe('Dienstende und nächster Tag', () => {
  it('rejects the cut during service hours', () => {
    const s = createGame();
    applyCommand(s, { type: 'endDay' });
    expect(s.time).toBe(8 * HOUR);
    expect(s.events.at(-1)?.message).toContain('ab 21:00 Uhr');
  });

  it('jumps to 08:00 of the next day and keeps the network consistent', () => {
    const s = evening();
    const parked = s.consists
      .filter((c) => !c.offstage)
      .map((c) => ({ id: c.id, head: c.head, path: c.path }));
    const switches = s.network.switches.map((sw) => sw.active);
    const vehicles = Object.keys(s.vehicles).length;
    applyCommand(s, { type: 'endDay' });
    expect(s.time).toBe(NEXT_MORNING);
    expect(Object.keys(s.vehicles)).toHaveLength(vehicles);
    placedOnce(s);
    noOverlaps(s);
    expect(s.reservations).toEqual([]);
    expect(s.preparedRoutes).toEqual([]);
    expect(s.network.switches.map((sw) => sw.active)).toEqual(switches);
    for (const p of parked)
      expect(s.consists.find((c) => c.id === p.id)).toMatchObject(p);
    expect(validateSave(structuredClone(s))).toEqual(s);
  });

  it('restarts the fixed timetable with a day offset', () => {
    const s = evening();
    applyCommand(s, { type: 'endDay' });
    expect(s.passenger!.nextDue).toBe(DAY + FIXED_TIMETABLE.passenger.first);
    expect(s.express!.nextDue).toBe(DAY + FIXED_TIMETABLE.express.first);
    expect(s.goods!.nextDue).toBe(DAY + FIXED_TIMETABLE.goods.first);
    expect(s.counterPassenger!.nextDue).toBe(DAY + 10.25 * HOUR);
    expect(s.passenger!.direction).toBe('westbound');
    expect(s.counterPassenger!.direction).toBe('eastbound');
    expect(s.trainNumbers).toMatchObject({ day: 1, passenger: 0 });
  });

  it('waits for trains on the line and lets the first train of the new day run on time', () => {
    const s = createGame();
    applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
    runUntil(s, (s) => s.passenger!.phase !== 'scheduled', 40000);
    s.time = 21 * HOUR + 60;
    expect(dayEndBlockers(s)).not.toEqual([]);
    const before = s.time;
    applyCommand(s, { type: 'endDay' });
    expect(s.time).toBe(before);
    expect(s.events.at(-1)?.message).toContain('Noch unterwegs');
    runUntil(s, (s) => s.passenger!.phase === 'scheduled', 80000);
    expect(s.passenger!.visit).toBe(1);
    applyCommand(s, { type: 'endDay' });
    expect(s.time).toBe(NEXT_MORNING);
    runUntil(s, (s) => s.passenger!.visit === 2, 40000);
    const entry = s.timetable.entries.at(-1)!;
    expect(entry.plannedArrival).toBe(
      DAY + FIXED_TIMETABLE.passenger.first + 300,
    );
    expect(arrivalDelay(entry, s.time)).toBe(0);
    expect(
      s.timetable.entries.every((e) => e.arrival !== null || e === entry),
    ).toBe(true);
    expect(validateSave(structuredClone(s))).toEqual(s);
  });

  it('starts no scheduled run at night', () => {
    const s = evening();
    s.passenger!.nextDue = s.time;
    for (let i = 0; i < 20 * 60; i++) tick(s);
    expect(s.passenger!.phase).toBe('scheduled');
    expect(s.passenger!.visit).toBe(0);
  });

  it('computes the night production instead of simulating it', () => {
    const s = evening();
    const simulated = structuredClone(s);
    applyCommand(s, { type: 'endDay' });
    for (let t = 21 * HOUR; t < NEXT_MORNING; t += 60) {
      simulated.time = t;
      tickProduction(simulated, 60);
    }
    const stores = (x: GameState) =>
      x.economy.industries.map((i) => i.stores.map((st) => st.amount));
    expect(stores(s)).toEqual(stores(simulated));
    expect(openSeconds([[6, 18]], 21 * HOUR, NEXT_MORNING)).toBe(2 * HOUR);
    expect(openSeconds([[0, 24]], 21 * HOUR, NEXT_MORNING)).toBe(11 * HOUR);
  });

  it('books one night fee per own locomotive', () => {
    const s = evening();
    s.ledger.upkeepDue = 0;
    const fee = nightFee(s);
    const balance = s.ledger.balance;
    applyCommand(s, { type: 'endDay' });
    const night = s.ledger.entries.filter((e) =>
      e.text.startsWith('Nachtpauschale'),
    );
    expect(fee.count).toBeGreaterThan(0);
    expect(night).toHaveLength(1);
    expect(night[0].amount).toBe(-fee.count * NIGHT_FEE);
    expect(s.ledger.balance).toBe(balance - fee.count * NIGHT_FEE);
    expect(s.ledger.upkeepAt).toBe(NEXT_MORNING + HOUR);
  });

  it('varies the Dg order and the special train timing with the day', () => {
    const s = evening();
    const gapToday = specialGap(s, s.special!);
    applyCommand(s, { type: 'endDay' });
    expect(specialGap(s, s.special!)).not.toBe(gapToday);
    s.goods!.nextDue = s.time;
    runUntil(s, (s) => s.goods!.phase !== 'scheduled', 40000);
    const c = s.consists.find((c) => c.id === s.goods!.consistId)!;
    const base = throughWagonIds('goods');
    expect(c.vehicleIds.slice(1)).not.toEqual(base);
    expect(c.vehicleIds.slice(1).toSorted()).toEqual(base.toSorted());
    expect(c.vehicleIds[1]).toBe(base[0]);
    expect(validateSave(structuredClone(s))).toEqual(s);
  });
});
