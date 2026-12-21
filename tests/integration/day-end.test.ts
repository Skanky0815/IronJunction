import { throughTrains } from '../../src/levels/network/through-trains';
import { grantOffers } from '../helpers/line-arrival';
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
import { NIGHT_FEE, ownVehicle } from '../../src/simulation/prices';
import { upkeepRate } from '../../src/simulation/ledger';
import { nightFee, dayEndBlockers } from '../../src/simulation/day-end';
import { throughWagonIds } from '../../src/simulation/through-fleet';
import { specialGap } from '../../src/simulation/special-trains';
import { arrivalDelay, lineSeconds } from '../../src/simulation/timetable';
import { DAY } from '../../src/simulation/service-day';
import { runUntil } from '../helpers/scenario';

const HOUR = 3600;
const NEXT_MORNING = DAY + 8 * HOUR;

function evening(s = createGame()) {
  s.time = 21 * HOUR;
  return s;
}

const upkeepEntries = (s: GameState) =>
  s.ledger.entries.filter((e) => e.text.startsWith('Fahrzeugunterhalt'));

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
    const c = s.consists.find((c) => c.id === s.passenger!.consistId)!;
    const runs = (['west', 'east'] as const).map((d) =>
      lineSeconds(s, c, 'passenger', d),
    );
    expect(runs).toContain(
      entry.plannedArrival! - DAY - FIXED_TIMETABLE.passenger.first - 300,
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

  it('settles the accrued upkeep once at the cut and keeps it over save and load', () => {
    const s = evening();
    s.ledger.upkeepDue = 0;
    const rate = upkeepRate(s);
    for (let i = 0; i < 20 * HOUR; i++) tick(s);
    s.paused = true;
    for (let i = 0; i < 20 * 60; i++) tick(s);
    const due = s.ledger.upkeepDue;
    expect(due).toBeCloseTo(rate / 24, 2);
    expect(upkeepEntries(s)).toHaveLength(0);
    expect(dayEndBlockers(s)).toEqual([]);
    const loaded = validateSave(s);
    loaded.paused = false;
    applyCommand(loaded, { type: 'endDay' });
    const [upkeep, ...more] = upkeepEntries(loaded);
    expect(more).toHaveLength(0);
    expect(upkeep.amount).toBeCloseTo(-due, 2);
    expect(loaded.ledger.upkeepDue).toBe(0);
    applyCommand(loaded, { type: 'endDay' });
    expect(upkeepEntries(loaded)).toHaveLength(1);
  });

  it('charges a vehicle bought in the afternoon only for its own hours', () => {
    const s = createGame();
    const before = upkeepRate(s);
    s.vehicles['bought'] = { ...Object.values(s.vehicles).find(ownVehicle)! };
    s.vehicles['bought'].id = 'bought';
    const added = upkeepRate(s) - before;
    for (let i = 0; i < 20 * HOUR; i++) tick(s);
    expect(s.ledger.upkeepDue).toBeCloseTo(((before + added) * HOUR) / DAY, 2);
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
    expect(s.ledger.upkeepDue).toBe(0);
  });

  it('varies the Dg order and the special train timing with the day', () => {
    const s = evening();
    const gapToday = specialGap(s, s.special!);
    applyCommand(s, { type: 'endDay' });
    expect(specialGap(s, s.special!)).not.toBe(gapToday);
    s.goods!.nextDue = s.time;
    runUntil(s, (s) => grantOffers(s) || s.goods!.phase !== 'scheduled', 40000);
    const c = s.consists.find((c) => c.id === s.goods!.consistId)!;
    const base = throughWagonIds(throughTrains.goods);
    expect(c.vehicleIds.slice(1)).not.toEqual(base);
    expect(c.vehicleIds.slice(1).toSorted()).toEqual(base.toSorted());
    expect(c.vehicleIds[1]).toBe(base[0]);
    expect(validateSave(structuredClone(s))).toEqual(s);
  });
});
