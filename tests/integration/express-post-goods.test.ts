import { describe, expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { configureThrough } from '../../src/simulation/through';
import { parkShunterInShed } from '../../src/simulation/fixed-timetable';
import { EXPRESS_GOODS_WAGON } from '../../src/simulation/express-goods';
import { storeState } from '../../src/simulation/economy-state';
import { planEconomy } from '../../src/simulation/economy';
import { cargoSpec, wagonClasses } from '../../src/simulation/wagon-classes';
import { validateSave } from '../../src/persistence/save';
import { voiceText } from '../../src/shared/voice-lines';
import { pwpostRampState } from '../../src/test-levels/levels/e2e-pwpost-rampe';
import { runUntil } from '../helpers/scenario';

const model = (key: string) => wagonClasses.find((c) => c.key === key)!.model;
const stock = (
  s: GameState,
  id: 'lindenau' | 'goodsShed',
  c: 'Stückgut' | 'Expressgut' | 'Post',
) => storeState(s, id, c)!.amount;

function morningWithGoods() {
  const s = loadingWorld();
  parkShunterInShed(s);
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  configureThrough(s, 'express', true, 1800);
  s.express!.nextDue = s.time;
  s.expressGoods = {
    vehicleId: EXPRESS_GOODS_WAGON,
    day: 0,
    phase: 'announced',
    detachedVisit: 0,
    missed: false,
  };
  return s;
}

describe('Expressgut und Post als eigene Waren', () => {
  it('bringt Expressgut aus dem Expressgutlager von Lindenau', () => {
    const s = morningWithGoods();
    const before = {
      express: stock(s, 'lindenau', 'Expressgut'),
      parcels: stock(s, 'lindenau', 'Stückgut'),
    };
    runUntil(s, (x) => x.expressGoods?.phase === 'detached', 40000);
    const order = s.orders.find((o) => o.vehicleId === EXPRESS_GOODS_WAGON)!;
    expect(order).toMatchObject({ commodity: 'Expressgut', to: 'goodsShed' });
    expect(s.vehicles[EXPRESS_GOODS_WAGON].cargo).toBe('Expressgut');
    expect(stock(s, 'lindenau', 'Expressgut')).toBeLessThan(before.express);
    expect(stock(s, 'lindenau', 'Stückgut')).toBeGreaterThanOrEqual(
      before.parcels,
    );
    const loaded = validateSave(structuredClone(s));
    expect(loaded.vehicles[EXPRESS_GOODS_WAGON]).toMatchObject({
      cargo: 'Expressgut',
      load: order.amount,
    });
  });

  it('entlädt Post aus dem PwPost in das Postlager des Güterschuppens', () => {
    const s = pwpostRampState();
    const parcels = stock(s, 'goodsShed', 'Stückgut'),
      post = stock(s, 'goodsShed', 'Post');
    expect(s.orders.every((o) => o.commodity === 'Post')).toBe(true);
    s.paused = false;
    for (
      let i = 0;
      i < 20 * 3600 && s.orders.some((o) => o.phase !== 'ready');
      i++
    )
      tick(s);
    expect(s.orders.every((o) => o.phase === 'ready')).toBe(true);
    expect(stock(s, 'goodsShed', 'Post')).toBeGreaterThan(post + 4);
    expect(stock(s, 'goodsShed', 'Stückgut')).toBeLessThanOrEqual(parcels);
    const call = s.events.findLast(
      (e) => e.radio?.line?.id === 'cargo-unloaded',
    )!;
    expect(
      voiceText(call.radio!.line, call.radio!.speaker, 'standard'),
    ).toMatch(/^Die Postsäcke sind runter/);
  });

  it('lässt Stückgut unverändert und weist falsche Wagen ab', () => {
    const s = createWorld();
    expect(
      s.orders.filter((o) => o.to === 'saw').map((o) => o.commodity),
    ).toEqual(['Stückgut', 'Stückgut', 'Stückgut']);
    expect(cargoSpec(model('iic13'), 'Expressgut')).toBeTruthy();
    expect(cargoSpec(model('iic13'), 'Post')).toBeFalsy();
    expect(cargoSpec(model('pwpost'), 'Post')).toBeTruthy();
    expect(cargoSpec(model('pwpost'), 'Expressgut')).toBeFalsy();
    expect(cargoSpec(model('pwpost'), 'Stückgut')).toBeFalsy();
    const tampered = structuredClone(s);
    tampered.orders[0].commodity = 'Post';
    expect(() => validateSave(tampered)).toThrow();
  });

  it('meldet knappe Post am Güterschuppen als eigenen Bedarf an', () => {
    const s = createWorld();
    const store = storeState(s, 'goodsShed', 'Post')!;
    store.consumed += store.amount;
    store.amount = 0;
    s.economy.planAt = s.time;
    planEconomy(s);
    const demand = s.economy.demands.find(
      (d) => d.industryId === 'goodsShed' && d.commodity === 'Post',
    );
    expect(demand?.amount).toBeGreaterThanOrEqual(5);
    expect(
      s.economy.transports.some(
        (t) => t.demandId === demand!.id && t.from === 'lindenau',
      ),
    ).toBe(true);
    expect(validateSave(structuredClone(s))).toBeTruthy();
  });
});
