import { loadingWorld } from '../../src/test-levels/loading-world';
import { settleShunter } from '../helpers/uncouple';
import { describe, expect, it } from 'vitest';
import { sawHead } from '../helpers/saw-zone';
import type { GameState } from '../../src/shared/types';
import { applyCommand, tick } from '../../src/simulation/engine';
import { createWorld } from '../../src/simulation/world';
import { COUPLER_GAP, consistLength } from '../../src/simulation/track';
import { industryState, storeState } from '../../src/simulation/economy-state';
import { storeConfig } from '../../src/simulation/industries';
import { planEconomy } from '../../src/simulation/economy';
import { PARKED_CARGO_DELAY } from '../../src/simulation/parked-cargo';
import { cargoReuseWorld } from '../../src/test-levels/levels/wagen-folgeauftrag';
import { validateSave } from '../../src/persistence/save';
import { scenarios } from '../helpers/scenarios';

const WAGONS = ['wagen-04', 'wagen-05', 'wagen-06'];

function run(s: GameState, seconds: number) {
  for (let i = 0; i < seconds * 20; i++) tick(s);
}

const consistOf = (s: GameState, id: string) =>
  s.consists.find((c) => c.vehicleIds.includes(id))!;
const phases = (s: GameState, ids = WAGONS) =>
  s.orders.filter((o) => ids.includes(o.vehicleId)).map((o) => o.phase);

function atSaw(s: GameState, fromEnd = 15) {
  const c = consistOf(s, 'wagen-04');
  c.path = [{ edgeId: 'saw', direction: 1 }];
  c.head = sawHead(s, fromEnd);
  return c;
}

function locoAgainst(s: GameState) {
  const wagons = consistOf(s, 'wagen-06');
  const loco = consistOf(s, 'lok-01');
  loco.path = [{ edgeId: 'saw', direction: 1 }];
  loco.head = wagons.head - consistLength(s, wagons) - COUPLER_GAP;
  loco.movementMode = 'shunt';
  applyCommand(s, { type: 'couple', consistId: loco.id });
  settleShunter(s);
  return consistOf(s, 'lok-01');
}

describe('Abgestellte Wagen an Anschlüssen', () => {
  it('entlädt erst nach fünf Spielminuten ohne Lok in der Zone', () => {
    const s = loadingWorld();
    atSaw(s);
    s.paused = true;
    run(s, 600);
    expect(phases(s)).toEqual(['pending', 'pending', 'pending']);
    s.paused = false;
    run(s, PARKED_CARGO_DELAY - 1);
    expect(phases(s)).toEqual(['pending', 'pending', 'pending']);
    run(s, 3);
    expect(phases(s)).toEqual(['working', 'working', 'pending']);
    expect(
      s.events.filter((e) => e.radio?.line?.id === 'cargo-unloading'),
    ).toHaveLength(1);
  });

  it('wartet nach der Standzeit bis zur Öffnung um neun Uhr', () => {
    const s = createWorld();
    atSaw(s);
    s.time = 9 * 3600 - PARKED_CARGO_DELAY - 5;
    run(s, PARKED_CARGO_DELAY + 4);
    expect(phases(s)).toEqual(['pending', 'pending', 'pending']);
    expect(industryState(s, 'saw').recipes[0].status).toBe('active');
    run(s, 2);
    expect(phases(s)).toEqual(['working', 'working', 'pending']);
  });

  it('sägt nach Ladeschluss weiter und entlädt erst am nächsten Morgen', () => {
    const s = createWorld();
    atSaw(s);
    s.time = 16 * 3600 - PARKED_CARGO_DELAY;
    run(s, PARKED_CARGO_DELAY + 5);
    expect(phases(s)).toEqual(['pending', 'pending', 'pending']);
    expect(industryState(s, 'saw').recipes[0].elapsed).toBeGreaterThan(
      PARKED_CARGO_DELAY,
    );
    s.time = (24 + 9) * 3600 - 1;
    run(s, 3);
    expect(phases(s)).toEqual(['working', 'working', 'pending']);
  });

  it('belädt einen abgestellten Wagen mit passendem Ladeauftrag', () => {
    const s = cargoReuseWorld();
    const store = storeState(s, 'saw', 'Schnittholz')!;
    store.amount += 6;
    store.produced += 6;
    planEconomy(s);
    run(s, 3);
    const [order] = s.orders.filter((o) => o.vehicleId === 'wagen-04');
    expect(order).toMatchObject({ operation: 'load', phase: 'pending' });
    run(s, PARKED_CARGO_DELAY + 2);
    expect(order.phase).toBe('working');
    expect(
      s.events.filter((e) => e.radio?.line?.id === 'cargo-unloading'),
    ).toHaveLength(1);
  });

  it('startet nicht, solange eine Lok angekuppelt ist', () => {
    const s = loadingWorld();
    atSaw(s);
    locoAgainst(s);
    run(s, PARKED_CARGO_DELAY + 60);
    expect(phases(s)).toEqual(['pending', 'pending', 'pending']);
  });

  it('startet nur Wagen, die vollständig in der Zone stehen', () => {
    const s = loadingWorld();
    atSaw(s, 110);
    run(s, PARKED_CARGO_DELAY + 2);
    expect(phases(s)).toEqual(['working', 'pending', 'pending']);
  });

  it('setzt die Wartezeit beim Ankuppeln vor Ablauf zurück', () => {
    const s = loadingWorld();
    atSaw(s);
    run(s, 200);
    const train = locoAgainst(s);
    applyCommand(s, {
      type: 'split',
      consistId: train.id,
      after: train.vehicleIds.indexOf('lok-01') === 0 ? 1 : 3,
    });
    settleShunter(s);
    run(s, PARKED_CARGO_DELAY - 10);
    expect(phases(s)).toEqual(['pending', 'pending', 'pending']);
    run(s, 12);
    expect(phases(s)).toEqual(['working', 'working', 'pending']);
  });

  it('wartet bei vollem Lager und beginnt, sobald Platz ist', () => {
    const s = loadingWorld();
    atSaw(s);
    const store = storeState(s, 'saw', 'Stückgut')!;
    run(s, PARKED_CARGO_DELAY - 2);
    const capacity = storeConfig('saw', 'Stückgut')!.capacity;
    const added = capacity - store.amount;
    store.produced += added;
    store.amount = capacity;
    run(s, 6);
    expect(phases(s)).toEqual(['pending', 'pending', 'pending']);
    const full = s.events.filter((e) => e.radio?.line?.id === 'stock-full');
    expect(full).toHaveLength(1);
    expect(full[0].radio?.speaker).toBe('willi-boettcher');
    store.amount -= added;
    store.consumed += added;
    const loaded = validateSave(structuredClone(s));
    expect(
      loaded.events.filter((e) => e.radio?.line?.id === 'stock-full'),
    ).toHaveLength(1);
    run(loaded, 2);
    expect(phases(loaded)).toEqual(['working', 'working', 'pending']);
    expect(
      loaded.events.filter((e) => e.radio?.line?.id === 'cargo-unloading'),
    ).toHaveLength(1);
    expect(
      loaded.events.some((e) => e.radio?.line?.id === 'stock-resumed'),
    ).toBe(false);
  });

  it('behält die abgelaufene Wartezeit über Speichern und Laden', () => {
    const s = loadingWorld();
    atSaw(s);
    run(s, 200);
    const loaded = validateSave(structuredClone(s));
    expect(loaded).toEqual(s);
    run(loaded, PARKED_CARGO_DELAY - 200 + 2);
    expect(phases(loaded)).toEqual(['working', 'working', 'pending']);
    const again = validateSave(structuredClone(loaded));
    run(again, 30);
    expect(
      again.events.filter((e) => e.radio?.line?.id === 'cargo-unloading'),
    ).toHaveLength(1);
  });

  it('weist eine manipulierte Abstellzeit ab', () => {
    const s = loadingWorld();
    atSaw(s);
    run(s, 10);
    const future = structuredClone(s);
    future.orders.find((o) => o.parkedAt !== undefined)!.parkedAt =
      s.time + 100;
    expect(() => validateSave(future)).toThrow('Abstellzeit');
  });

  it('lässt am Schotterwerk einen allein abgestellten Wagen stehen', () => {
    const s = scenarios.t3WithOpenWagonsAtGravelWorks();
    const train = consistOf(s, 'lok-01');
    const at = train.vehicleIds.indexOf('lok-01');
    applyCommand(s, {
      type: 'split',
      consistId: train.id,
      after: at === 0 ? 1 : at,
    });
    run(s, PARKED_CARGO_DELAY + 60);
    expect(phases(s, ['wagen-01', 'wagen-02', 'wagen-03'])).toEqual([
      'pending',
      'pending',
      'pending',
    ]);
  });

  it('refuses a manual start at the sawmill and still waits for the parking time', () => {
    const s = loadingWorld();
    const c = atSaw(s);
    applyCommand(s, { type: 'cargo', consistId: c.id });
    expect(phases(s)).toEqual(['pending', 'pending', 'pending']);
    expect(s.events.at(-1)?.message).toContain('von selbst');
    run(s, PARKED_CARGO_DELAY + 2);
    expect(phases(s)).toContain('working');
  });

  it('starts nothing for a locomotive still coupled in the zone', () => {
    const s = loadingWorld();
    atSaw(s);
    locoAgainst(s);
    run(s, PARKED_CARGO_DELAY + 30);
    expect(phases(s)).toEqual(['pending', 'pending', 'pending']);
  });
});
