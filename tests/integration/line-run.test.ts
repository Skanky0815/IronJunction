import { describe, expect, it } from 'vitest';
import type { Consist, GameState } from '../../src/shared/types';
import { applyCommand, tick } from '../../src/simulation/engine';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { createGame } from '../../src/simulation/fixed-timetable';
import { validateSave } from '../../src/persistence/save';
import { LINE_VMAX, inboundRun, lineRun } from '../../src/simulation/line-run';
import {
  COAL_PER_METER,
  EMPTY_RUN_FINE,
  WATER_PER_METER,
} from '../../src/simulation/line-supplies';
import { KMH } from '../../src/simulation/speed-profile';

function run(s: GameState, until: () => boolean, limit = 200000) {
  for (let i = 0; i < limit && !until(); i++) tick(s);
}
const lok = (s: GameState) =>
  s.consists.find((c) => c.vehicleIds.includes('lok-01'))!;
const trip = (s: GameState) => s.transfers.trips[0];

function lz(s: GameState, vehicleId: string): Consist {
  return { ...lok(s), id: `lz-${vehicleId}`, vehicleIds: [vehicleId] };
}

function locomotiveOf(s: GameState, model: string) {
  return Object.values(s.vehicles).find(
    (v) => v.kind === 'locomotive' && v.model === model,
  )!.id;
}

describe('Außenstrecke', () => {
  it('lets a T 3 need longer than a T 11 and never exceeds the line limit', () => {
    const s = createGame();
    const t3 = lineRun(
      s,
      lz(s, locomotiveOf(s, 'Preußische T 3')),
      9000,
      false,
    );
    const t11 = lineRun(
      s,
      lz(s, locomotiveOf(s, 'Preußische T 11')),
      9000,
      false,
    );
    expect(t3.seconds).toBeGreaterThan(t11.seconds);
    expect(t3.peak).toBeCloseTo(40 * KMH, 5);
    for (const r of [t3, t11]) expect(r.peak).toBeLessThanOrEqual(LINE_VMAX);
  });

  it('is held to the slowest wagon or brake limit', () => {
    const s = createGame();
    const id = locomotiveOf(s, 'Preußische T 11');
    const wagon = Object.values(s.vehicles).find((v) => v.kind === 'wagon')!;
    wagon.maxSpeed = 30;
    const c = { ...lz(s, id), vehicleIds: [id, wagon.id] };
    expect(lineRun(s, c, 5000, false).peak).toBeCloseTo(30 * KMH, 5);
  });

  it('accelerates a heavier loaded train of the same locomotive more slowly', () => {
    const s = createGame();
    const id = locomotiveOf(s, 'Preußische T 3');
    const wagons = Object.values(s.vehicles)
      .filter((v) => v.kind === 'wagon')
      .slice(0, 3);
    const c = { ...lz(s, id), vehicleIds: [id, ...wagons.map((v) => v.id)] };
    const light = lineRun(s, c, 5000, false);
    for (const v of wagons) v.load = v.capacity;
    const heavy = lineRun(s, c, 5000, false);
    expect(heavy.seconds).toBeGreaterThan(light.seconds);
  });
});

describe('Übergabe über die Außenstrecke', () => {
  function returning() {
    const s = loadingWorld();
    applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
    applyCommand(s, {
      type: 'departTransfer',
      consistId: lok(s).id,
      neighbourId: 'lindenau',
    });
    run(s, () => trip(s)?.phase === 'arrived');
    return s;
  }

  it('times the Lz return from the run and books its supplies once', () => {
    const s = returning();
    const loco = s.vehicles['lok-01'];
    Object.assign(loco, { slagKg: 0, smokeboxKg: 0 });
    const before = { fuel: loco.fuel, water: loco.water };
    applyCommand(s, {
      type: 'returnTransfer',
      locomotiveId: 'lok-01',
      wagonIds: [],
    });
    const c = lok(s);
    expect(trip(s).returnAt).toBe(
      s.time + inboundRun(s, c, c.offstage!).seconds,
    );
    expect(loco.fuel).toBeCloseTo(before.fuel - 9000 * COAL_PER_METER, 6);
    expect(loco.water).toBeCloseTo(before.water - 9000 * WATER_PER_METER, 6);
    const loaded = validateSave(structuredClone(s));
    run(s, () => trip(s)?.phase === 'entering');
    run(loaded, () => trip(loaded)?.phase === 'entering');
    expect(loaded.time).toBe(s.time);
    expect(loaded.vehicles['lok-01'].fuel).toBe(s.vehicles['lok-01'].fuel);
    expect(lok(s).speed).toBeGreaterThan(0);
  });

  it('fines an own locomotive that runs out of supplies on the line', () => {
    const s = returning();
    s.vehicles['lok-01'].water = 100;
    const balance = s.ledger.balance;
    applyCommand(s, {
      type: 'returnTransfer',
      locomotiveId: 'lok-01',
      wagonIds: [],
    });
    expect(s.vehicles['lok-01'].water).toBe(0);
    expect(s.ledger.balance).toBeCloseTo(balance - EMPTY_RUN_FINE, 6);
    expect(s.events.at(-1)?.message).toBeDefined();
  });
});
