import { loadingWorld } from '../../src/test-levels/loading-world';
import { legacyTimber } from '../helpers/legacy-timber';
import { cargoReason } from '../../src/simulation/cargo';
import { startWork } from '../helpers/cargo-work';
import { sawHead } from '../helpers/saw-zone';
import { describe, expect, it } from 'vitest';
import { cargoReuseWorld } from '../../src/test-levels/levels/wagen-folgeauftrag';
import { applyCommand, tick } from '../../src/simulation/engine';
import { planEconomy } from '../../src/simulation/economy';
import { storeState } from '../../src/simulation/economy-state';
import { loadAtNeighbour } from '../../src/simulation/economy-wagons';
import { validateSave } from '../../src/persistence/save';
import type { GameState } from '../../src/shared/types';

function run(s: GameState, seconds: number) {
  for (let i = 0; i < seconds * 20; i++) tick(s);
}

function boards(s: GameState) {
  const store = storeState(s, 'saw', 'Schnittholz')!;
  store.amount += 6;
  store.produced += 6;
  planEconomy(s);
}

describe('Wagen nach der Entladung', () => {
  it('gibt nur den fertig entladenen Wagen frei und behält Lieferung, Erlös und Standort', () => {
    const s = cargoReuseWorld();
    const order = s.orders.find((o) => o.vehicleId === 'wagen-04')!;
    const other = s.orders.find((o) => o.vehicleId === 'wagen-05')!;
    const original = structuredClone(s.consists);
    const owner = s.vehicles['wagen-04'].owner;
    const loaded = validateSave(s);
    run(s, 1);
    expect(s.vehicles['wagen-04'].orderId).toBe(order.id);
    run(s, 2);
    run(loaded, 3);
    expect(s).toEqual(loaded);
    expect(s.vehicles['wagen-04']).toMatchObject({
      orderId: null,
      destination: null,
      cargo: 'Leer',
      load: 0,
      owner,
    });
    expect(s.orders.some((o) => o.id === order.id)).toBe(false);
    expect(other.phase).toBe('pending');
    expect(s.vehicles['wagen-05'].load).toBe(8);
    expect(s.consists.map((c) => [c.id, c.path, c.head, c.vehicleIds])).toEqual(
      original.map((c) => [c.id, c.path, c.head, c.vehicleIds]),
    );
    const entries = s.ledger.entries.filter(
      (e) => e.ref === `fracht:${order.id}`,
    );
    expect(entries).toHaveLength(1);
    expect(
      s.economy.transports.find((t) => t.id === order.transportId)?.delivered,
    ).toBeCloseTo(8);
    run(s, 3);
    expect(
      s.ledger.entries.filter((e) => e.ref === `fracht:${order.id}`),
    ).toEqual(entries);
    expect(validateSave(s)).toEqual(s);
  });

  it('lässt Schnittholz nach der Stückgutentladung ohne passenden Wagen offen', () => {
    const s = cargoReuseWorld();
    boards(s);
    run(s, 3);
    expect(s.vehicles['wagen-04'].orderId).toBeNull();
    expect(
      s.economy.transports.find((t) => t.commodity === 'Schnittholz'),
    ).toMatchObject({ assigned: 0, status: 'open' });
    expect(validateSave(s)).toEqual(s);
  });

  it('startet einen früher zugeteilten Schnittholzauftrag am leeren G nicht', () => {
    const s = validateSave(legacyTimber(0));
    const o = s.orders.find((o) => o.vehicleId === 'wagen-04')!;
    expect(cargoReason(s, o)).toMatch(/Wagenbauart/);
    run(s, 310);
    expect(o.phase).toBe('pending');
    expect(s.vehicles[o.vehicleId].load).toBe(0);
  });

  it('setzt eine gespeicherte Teilbeladung fort und behält den abholbereiten Auftrag', () => {
    const original = legacyTimber();
    const s = validateSave(JSON.parse(JSON.stringify(original)));
    expect(s).toEqual(original);
    const next = s.orders.find((o) => o.vehicleId === 'wagen-04')!;
    expect(s.vehicles[next.vehicleId].load).toBeGreaterThan(0);
    const c = s.consists.find((c) => c.vehicleIds.includes('wagen-04'))!;
    startWork(s, c.id);
    run(s, next.duration + 1);
    expect(s.vehicles['wagen-04'].orderId).toBe(next.id);
    expect(next.phase).toBe('ready');
    expect(s.vehicles['wagen-04'].load).toBe(next.amount);
    expect(validateSave(s)).toEqual(s);
  });

  it('lässt einen entladenen Omk bis zur bestätigten Schotterzuweisung frei', () => {
    const s = loadingWorld();
    const v = s.vehicles['wagen-01'];
    const old = s.orders.find((o) => o.vehicleId === v.id)!;
    s.economy.transports.find((t) => t.id === old.transportId)!.assigned -=
      old.amount;
    s.orders = s.orders.filter((o) => o !== old);
    v.orderId = null;
    const inbound = loadAtNeighbour(s, v)!;
    expect(inbound.commodity).toBe('Rundholz');
    const c = s.consists.find((c) => c.vehicleIds.includes(v.id))!;
    c.path = [{ edgeId: 'saw', direction: 1 }];
    c.head = sawHead(s);
    inbound.phase = 'working';
    run(s, inbound.duration + 1);
    expect(v.orderId).toBeNull();
    const gravel = s.economy.transports.find(
      (t) => t.commodity === 'Schotter',
    )!;
    expect(gravel.amount - gravel.assigned).toBe(15);
    applyCommand(s, {
      type: 'assignTransportWagon',
      transportId: gravel.id,
      vehicleId: v.id,
      amount: 15,
    });
    const outbound = s.orders.find((o) => o.vehicleId === v.id)!;
    expect(outbound).toMatchObject({
      commodity: 'Schotter',
      site: 'mine',
      operation: 'load',
    });
    expect(
      s.ledger.entries.filter((e) => e.ref === `fracht:${inbound.id}`),
    ).toHaveLength(1);
    expect(validateSave(s)).toEqual(s);
  });
});
