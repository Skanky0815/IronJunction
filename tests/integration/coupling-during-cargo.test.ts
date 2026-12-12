import { settleShunter } from '../helpers/uncouple';
import { describe, expect, it } from 'vitest';
import { startWork } from '../helpers/cargo-work';
import { sawHead } from '../helpers/saw-zone';
import type { GameState } from '../../src/shared/types';
import type { Commodity } from '../../src/shared/economy-types';
import { applyCommand, tick } from '../../src/simulation/engine';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { COUPLER_GAP, consistLength } from '../../src/simulation/track';
import { storeState } from '../../src/simulation/economy-state';
import { planEconomy } from '../../src/simulation/economy';
import { checkShuntingCargo } from '../../src/simulation/shunting-cargo';
import { cargoReuseWorld } from '../../src/test-levels/levels/wagen-folgeauftrag';
import { validateSave } from '../../src/persistence/save';

const WAGONS = ['wagen-04', 'wagen-05', 'wagen-06'];

function run(s: GameState, seconds: number) {
  for (let i = 0; i < seconds * 20; i++) tick(s);
}

const consistOf = (s: GameState, id: string) =>
  s.consists.find((c) => c.vehicleIds.includes(id))!;
const ordersOf = (s: GameState, ids = WAGONS) =>
  s.orders.filter((o) => ids.includes(o.vehicleId));

function atSaw(s: GameState) {
  const wagons = consistOf(s, 'wagen-04');
  wagons.path = [{ edgeId: 'saw', direction: 1 }];
  wagons.head = sawHead(s) - 2;
  return wagons;
}

function locoBehind(s: GameState, wagons = consistOf(s, 'wagen-06')) {
  const loco = consistOf(s, 'lok-01');
  loco.path = [{ edgeId: 'saw', direction: 1 }];
  loco.head = wagons.head - consistLength(s, wagons) - COUPLER_GAP;
  loco.movementMode = 'shunt';
  return loco;
}

function snapshot(s: GameState, commodity: Commodity) {
  const store = storeState(s, 'saw', commodity)!;
  return {
    loads: WAGONS.map((id) => s.vehicles[id].load),
    remaining: ordersOf(s).map((o) => o.remaining),
    store: store.amount,
    ledger: s.ledger.entries.length,
  };
}

function coupleNow(s: GameState) {
  const loco = consistOf(s, 'lok-01');
  applyCommand(s, { type: 'couple', consistId: loco.id });
  settleShunter(s);
}

function push(s: GameState) {
  const train = consistOf(s, 'lok-01');
  applyCommand(s, {
    type: 'move',
    consistId: train.id,
    edgeId: 'saw',
    distance: train.head + 1,
  });
  for (let i = 0; i < 20 * 120 && (train.speed || train.target !== null); i++)
    tick(s);
  const route = s.reservations.find((r) => r.consistId === train.id);
  if (route) applyCommand(s, { type: 'releaseRoute', routeId: route.id });
  return train;
}

function interrupted(s: GameState, commodity: Commodity) {
  coupleNow(s);
  const before = snapshot(s, commodity);
  const train = push(s);
  expect(train.vehicleIds).toEqual(expect.arrayContaining(WAGONS));
  expect(ordersOf(s).map((o) => o.phase)).toEqual([
    'pending',
    'pending',
    'pending',
  ]);
  expect(snapshot(s, commodity)).toEqual(before);
  expect(s.events.some((e) => e.message.includes('unterbrochen'))).toBe(true);
  expect(validateSave(structuredClone(s))).toEqual(s);
  return train;
}

describe('Ankuppeln während der Ladearbeiten', () => {
  it('unterbricht eine Teilentladung, lässt nachdrücken und entlädt den Rest', () => {
    const s = loadingWorld();
    const wagons = atSaw(s);
    const store = storeState(s, 'saw', 'Stückgut')!;
    const balance = () => store.amount + store.consumed - store.produced;
    const total =
      balance() + WAGONS.reduce((sum, id) => sum + s.vehicles[id].load, 0);
    startWork(s, wagons.id);
    run(s, 600);
    locoBehind(s);
    const train = interrupted(s, 'Stückgut');
    startWork(s, train.id);
    run(s, 4300);
    expect(ordersOf(s).every((o) => o.phase === 'ready')).toBe(true);
    expect(WAGONS.every((id) => s.vehicles[id].load === 0)).toBe(true);
    expect(balance()).toBeCloseTo(total);
  });

  it('unterbricht eine Teilbeladung und lädt danach die Restmenge', () => {
    const s = cargoReuseWorld();
    const store = storeState(s, 'saw', 'Schnittholz')!;
    store.amount += 6;
    store.produced += 6;
    planEconomy(s);
    run(s, 3);
    const order = ordersOf(s, ['wagen-04'])[0];
    expect(order).toMatchObject({ operation: 'load', phase: 'pending' });
    startWork(s, consistOf(s, 'wagen-04').id);
    run(s, order.duration / 3);
    const partial = s.vehicles['wagen-04'].load;
    expect(partial).toBeGreaterThan(0);
    expect(partial).toBeLessThan(order.amount);
    locoBehind(s);
    const train = interrupted(s, 'Schnittholz');
    expect(s.vehicles['wagen-04'].load).toBeGreaterThanOrEqual(partial);
    expect(s.vehicles['wagen-04'].load).toBeLessThan(order.amount);
    startWork(s, train.id);
    run(s, order.duration);
    expect(order.phase).toBe('ready');
    expect(s.vehicles['wagen-04'].load).toBe(order.amount);
  });

  it('behandelt die Unterbrechung im Rangierplan nicht als erledigt', () => {
    const s = loadingWorld();
    const wagons = atSaw(s);
    startWork(s, wagons.id);
    run(s, 300);
    locoBehind(s);
    const train = interrupted(s, 'Stückgut');
    const step = {
      kind: 'unload' as const,
      site: 'saw' as const,
      orderIds: ordersOf(s).map((o) => o.id),
      label: 'Entladen',
    };
    expect(checkShuntingCargo(s, train, step)).toBe('interrupted');
  });

  it('lässt einen Fehlversuch und Ladearbeiten anderer Verbände unberührt', () => {
    const s = loadingWorld();
    atSaw(s);
    applyCommand(s, {
      type: 'split',
      consistId: consistOf(s, 'wagen-04').id,
      after: 1,
    });
    startWork(s, consistOf(s, 'wagen-04').id);
    startWork(s, consistOf(s, 'wagen-05').id);
    run(s, 300);
    const loco = locoBehind(s);
    loco.head -= 5;
    applyCommand(s, { type: 'couple', consistId: loco.id });
    settleShunter(s);
    expect(s.events.at(-1)?.message).toContain('Kein kuppelbarer Verband');
    expect(ordersOf(s).every((o) => o.phase === 'working')).toBe(true);
    loco.head += 5;
    applyCommand(s, { type: 'couple', consistId: loco.id });
    settleShunter(s);
    expect(ordersOf(s, ['wagen-04'])[0].phase).toBe('working');
    expect(ordersOf(s, ['wagen-05', 'wagen-06']).map((o) => o.phase)).toEqual([
      'pending',
      'pending',
    ]);
  });
});
