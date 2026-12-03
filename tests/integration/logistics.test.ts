import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { cargoReason } from '../../src/simulation/cargo';
import { accelerationLimit } from '../../src/simulation/motion';
import { vehiclePoses, occupancy } from '../../src/simulation/track';
import { validateSave } from '../../src/persistence/save';
import type { GameState } from '../../src/shared/types';
import { storeState } from '../../src/simulation/economy-state';
import { planEconomy } from '../../src/simulation/economy';
import { totalLoad } from '../helpers/cargo';

function finish(s: GameState) {
  for (let i = 0; i < 30000 && s.consists[0].target !== null; i++) tick(s);
  expect(s.consists[0].target, s.events.at(-1)?.message).toBeNull();
  applyCommand(s, { type: 'releaseRoute', routeId: 'F-c1' });
}
function drive(s: GameState, edgeId: string, distance: number) {
  applyCommand(s, { type: 'planMove', consistId: 'c1', edgeId, distance });
  applyCommand(s, { type: 'setRoute', consistId: 'c1' });
  expect(s.reservations[0]?.phase, s.events.at(-1)?.message).toBe('set');
  applyCommand(s, { type: 'startRoute', routeId: 'F-c1' });
  finish(s);
}
function consist(site: 'mine' | 'saw') {
  const s = createWorld(),
    c = s.consists[0],
    group = s.consists[site === 'mine' ? 1 : 2];
  c.vehicleIds = [...group.vehicleIds, ...c.vehicleIds];
  s.consists = s.consists.filter((x) => x !== group);
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  return s;
}
describe('Wagenaufträge mit tatsächlicher Ladung', () => {
  it('stellt offene Wagen zu, lädt sie im festen Takt und fährt mit höherer Masse ohne Identitätsverlust zurück', () => {
    const s = consist('mine'),
      c = s.consists[0],
      emptyAcceleration = accelerationLimit(s, c),
      ids = s.consists.flatMap((c) => c.vehicleIds).sort();
    expect(
      s.orders
        .filter((o) => c.vehicleIds.includes(o.vehicleId))
        .every((o) => cargoReason(s, o) !== null),
    ).toBe(true);
    applyCommand(s, { type: 'cargo', consistId: c.id });
    expect(s.orders.some((o) => o.phase === 'working')).toBe(false);
    drive(s, 'mine', s.network.edges.mine.geometry.length - 10);
    const poses = vehiclePoses(s);
    applyCommand(s, { type: 'cargo', consistId: c.id });
    expect(s.orders.filter((o) => o.phase === 'working')).toHaveLength(3);
    applyCommand(s, { type: 'reverse', consistId: c.id });
    expect(vehiclePoses(s)).toEqual(poses);
    applyCommand(s, {
      type: 'planMove',
      consistId: c.id,
      edgeId: 'west',
      distance: 100,
    });
    expect(c.plan).toBeUndefined();
    for (let i = 0; i < 600; i++) tick(s);
    const load = c.vehicleIds.reduce((sum, id) => sum + s.vehicles[id].load, 0);
    expect(load).toBeCloseTo(15, 6);
    const loaded = validateSave(s);
    applyCommand(s, { type: 'pause' });
    const paused = structuredClone(s);
    for (let i = 0; i < 100; i++) tick(s);
    expect(s).toEqual(paused);
    applyCommand(s, { type: 'pause' });
    for (let i = 0; i < 1300; i++) {
      tick(s);
      tick(loaded);
    }
    expect(loaded).toEqual(s);
    expect(c.vehicleIds.reduce((sum, id) => sum + s.vehicles[id].load, 0)).toBe(
      45,
    );
    expect(accelerationLimit(s, c)).toBeLessThan(emptyAcceleration);
    expect(vehiclePoses(s)).toEqual(poses);
    expect(
      s.orders
        .filter((o) => c.vehicleIds.includes(o.vehicleId))
        .every((o) => o.phase === 'ready'),
    ).toBe(true);
    applyCommand(s, { type: 'reverse', consistId: c.id });
    drive(s, 'west', 100);
    expect(
      occupancy(s)
        .filter((o) => o.consistId === c.id)
        .every((o) => o.edgeId === 'west'),
    ).toBe(true);
    expect(s.consists.flatMap((c) => c.vehicleIds).sort()).toEqual(ids);
    expect(validateSave(s)).toEqual(s);
  });
  it('entlädt Stückgut ins Lager des Sägewerks und setzt die leeren Wagen für Schnittholz ein', () => {
    const s = consist('saw'),
      c = s.consists[0],
      parcels = s.economy.transports[0];
    expect(totalLoad(s, c.vehicleIds)).toBe(24);
    drive(s, 'saw', s.network.edges.saw.geometry.length - 10);
    const before = vehiclePoses(s),
      store = storeState(s, 'saw', 'Stückgut')!,
      stockBefore = store.amount + 24 + store.consumed;
    applyCommand(s, { type: 'cargo', consistId: c.id });
    for (let i = 0; i < 1201; i++) tick(s);
    expect(totalLoad(s, c.vehicleIds)).toBe(0);
    expect(store.amount + store.consumed).toBeCloseTo(stockBefore, 6);
    expect(vehiclePoses(s)).toEqual(before);
    expect(parcels.status).toBe('fulfilled');
    for (let i = 0; i < 1300; i++) tick(s);
    expect(s.economy.demands[0].status).toBe('fulfilled');
    expect(c.vehicleIds.map((id) => s.vehicles[id].destination)).toEqual([
      null,
      null,
      null,
      null,
    ]);
    const boards = storeState(s, 'saw', 'Schnittholz')!;
    boards.amount += 6;
    boards.produced += 6;
    planEconomy(s);
    const timber = s.orders.filter(
      (o) =>
        c.vehicleIds.includes(o.vehicleId) && o.commodity === 'Schnittholz',
    );
    expect(timber).toHaveLength(2);
    expect(timber[0]).toMatchObject({
      operation: 'load',
      phase: 'pending',
      to: 'westhafen',
    });
    expect(cargoReason(s, timber[0])).toBeNull();
    expect(validateSave(s)).toEqual(s);
  });
  it('weist manipulierte Ladung, Kapazitätsüberschreitung und Arbeiten außerhalb der Zone ab', () => {
    const s = createWorld(),
      c = s.consists[1],
      order = s.orders.find((o) => o.vehicleId === c.vehicleIds[0])!;
    const bad = structuredClone(s);
    bad.vehicles[order.vehicleId].load = 16;
    expect(() => validateSave(bad)).toThrow('Fahrzeug');
    const wrong = structuredClone(s);
    wrong.orders.find((o) => o.site === 'mine')!.site = 'saw';
    expect(() => validateSave(wrong)).toThrow('Wagenauftrag');
    const working = structuredClone(s);
    working.orders[0].phase = 'working';
    expect(() => validateSave(working)).toThrow('Ladearbeiten');
    c.path = [{ edgeId: 'mine', direction: 1 }];
    c.head = s.network.edges.mine.geometry.length;
    expect(cargoReason(s, order)).not.toBeNull();
    const missing = structuredClone(s);
    missing.orders.pop();
    expect(() => validateSave(missing)).toThrow('leer');
    const stolen = structuredClone(s);
    stolen.economy.industries[1].stores[0].amount += 5;
    expect(() => validateSave(stolen)).toThrow('Warenbilanz');
  });
});
