import { describe, expect, it } from 'vitest';
import { scenarios } from '../helpers/scenarios';
import { canService } from '../../src/simulation/service';
import { cargoReason } from '../../src/simulation/cargo';
import { occupancy } from '../../src/simulation/track';
import { validateSave } from '../../src/persistence/save';
import type { GameState } from '../../src/shared/types';

function parked(s: GameState, id = 'c1') {
  const c = s.consists.find((c) => c.id === id)!;
  expect(c.speed).toBe(0);
  expect(c.target).toBeNull();
  expect(c.journey).toBeUndefined();
  expect(s.reservations.some((r) => r.consistId === id)).toBe(false);
  return c;
}

describe('Playwright-Ausgangsszenarien', () => {
  it('t3AtBwWaterCrane stellt die T3 am Bw-Wasserkran ab', () => {
    const s = scenarios.t3AtBwWaterCrane(),
      c = parked(s);
    expect(c.vehicleIds).toEqual(['lok-01']);
    expect(canService(s, c, 'water')).toBeNull();
    expect(canService(s, c, 'coal')).not.toBeNull();
    expect(s.vehicles['lok-01'].water).toBeLessThan(4000);
    expect(validateSave(structuredClone(s))).toEqual(s);
  });
  it('t3InEngineShed stellt die T3 allein am Lokschuppen ab', () => {
    const s = scenarios.t3InEngineShed(),
      c = parked(s);
    expect(canService(s, c, 'repair')).toBeNull();
    expect(s.vehicles['lok-01'].fuel).toBeLessThan(1000);
    expect(occupancy(s)).toHaveLength(7);
    expect(validateSave(structuredClone(s))).toEqual(s);
  });
  it('g81WaitingAtSignalN lässt G 8.1 am gesperrten Signal N warten', () => {
    const s = scenarios.g81WaitingAtSignalN();
    expect(s.interlockingMode).toBe('automatic');
    expect(s.freight?.phase).toBe('atSignal');
    expect(s.freight?.waitReason).toContain('Signal N');
    expect(Object.keys(s.vehicles)).toHaveLength(
      9 + s.transfers.parkedWagons.length + s.freight!.incomingIds.length,
    );
    const train = s.consists.find((c) => c.vehicleIds.includes('g8-01'))!;
    expect(train.movementMode).toBe('train');
    expect(validateSave(structuredClone(s))).toEqual(s);
  });
  it('t3WithOpenWagonsAtGravelWorks stellt die offenen Wagen ladebereit ins Schotterwerk', () => {
    const s = scenarios.t3WithOpenWagonsAtGravelWorks(),
      c = parked(s);
    expect(c.vehicleIds.toSorted()).toEqual([
      'lok-01',
      'wagen-01',
      'wagen-02',
      'wagen-03',
    ]);
    const orders = s.orders.filter((o) => c.vehicleIds.includes(o.vehicleId));
    expect(orders).toHaveLength(3);
    expect(orders.every((o) => o.phase === 'pending')).toBe(true);
    expect(orders.filter((o) => cargoReason(s, o) === null)).toHaveLength(1);
    expect(validateSave(structuredClone(s))).toEqual(s);
  });
  it('t3BeforeWagonsOnGl2 hält die T3 kuppelbereit vor den Wagen auf Gleis 3', () => {
    const s = scenarios.t3BeforeWagonsOnGl2(),
      c = parked(s);
    expect(c.stopReason).toBe('occupied');
    expect(c.vehicleIds).toEqual(['lok-01']);
    expect(validateSave(structuredClone(s))).toEqual(s);
  });
  it('t3WithLoadedWagonsAtGravelWorks stellt die beladenen Wagen abholbereit ins Schotterwerk', () => {
    const s = scenarios.t3WithLoadedWagonsAtGravelWorks(),
      c = parked(s);
    const orders = s.orders.filter((o) => c.vehicleIds.includes(o.vehicleId));
    expect(orders).toHaveLength(3);
    expect(orders.every((o) => o.phase === 'ready')).toBe(true);
    expect(c.vehicleIds.map((id) => s.vehicles[id].load)).toContain(15);
    expect(validateSave(structuredClone(s))).toEqual(s);
  });
});
