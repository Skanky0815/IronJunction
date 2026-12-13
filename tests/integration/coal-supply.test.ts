import { describe, expect, it } from 'vitest';
import { startWork } from '../helpers/cargo-work';
import { applyCommand, tick } from '../../src/simulation/engine';
import { cargoWaitReason } from '../../src/simulation/cargo';
import { stock, storeState } from '../../src/simulation/economy-state';
import { validateSave } from '../../src/persistence/save';
import { coalSupplySetup } from '../helpers/coal-supply';

describe('coal wagon, bunker and locomotive supply chain', () => {
  it('unloads real wagon coal and refills the locomotive only during repeated hunt pours', () => {
    const { s, c, v, wagon, order } = coalSupplySetup();
    const initial = stock(s, 'bw', 'Kohle'),
      load = v.load;
    expect(validateSave(s)).toEqual(s);
    startWork(s, wagon.id);
    for (let i = 0; i < 500; i++) tick(s);
    expect(v.load).toBeLessThan(load);
    expect(stock(s, 'bw', 'Kohle') + v.load).toBeCloseTo(initial + load, 7);
    const loaded = validateSave(s);
    for (let i = 0; i < 200000 && order.phase !== 'ready'; i++) {
      tick(s);
      tick(loaded);
    }
    expect(loaded).toEqual(s);
    expect(v.load).toBe(0);
    expect(stock(s, 'bw', 'Kohle')).toBeCloseTo(initial + load, 7);
    applyCommand(s, { type: 'service', consistId: c.id, kind: 'coal' });
    for (let i = 0; i < 360; i++) tick(s);
    expect(s.vehicles['lok-01'].fuel).toBe(1000);
    for (let i = 0; i < 60; i++) tick(s);
    expect(s.vehicles['lok-01'].fuel).toBeGreaterThan(1000);
    const mid = validateSave(s);
    for (let i = 0; i < 4000 && c.service; i++) {
      tick(s);
      tick(mid);
    }
    expect(mid).toEqual(s);
    expect(s.vehicles['lok-01'].fuel).toBeCloseTo(1900, 7);
    expect(stock(s, 'bw', 'Kohle')).toBeCloseTo(initial + load - 0.9, 7);
    expect(validateSave(s)).toEqual(s);
  });

  it('keeps a full bunker from swallowing wagon coal and locks a working wagon against movement', () => {
    const { s, v, wagon, order } = coalSupplySetup();
    const store = storeState(s, 'bw', 'Kohle')!;
    store.amount = 20;
    startWork(s, wagon.id);
    expect(cargoWaitReason(s, order)).toContain('voll');
    const load = v.load,
      head = wagon.head;
    applyCommand(s, { type: 'reverse', consistId: wagon.id });
    applyCommand(s, {
      type: 'move',
      consistId: wagon.id,
      edgeId: 'coal',
      distance: 200,
    });
    for (let i = 0; i < 20; i++) tick(s);
    expect(v.load).toBe(load);
    expect(wagon.head).toBe(head);
  });

  it('ends a partial supply when the bunker is empty and never invents the missing coal', () => {
    const { s, c } = coalSupplySetup();
    const store = storeState(s, 'bw', 'Kohle')!;
    store.amount = 0.1;
    applyCommand(s, { type: 'service', consistId: c.id, kind: 'coal' });
    expect(c.service?.coal?.amount).toBe(100);
    s.paused = true;
    tick(s);
    expect(s.vehicles['lok-01'].fuel).toBe(1000);
    s.paused = false;
    for (let i = 0; i < 601; i++) tick(s);
    expect(c.service).toBeUndefined();
    expect(s.vehicles['lok-01'].fuel).toBeCloseTo(1100, 7);
    expect(store.amount).toBe(0);
    expect(
      s.events.filter((e) => e.radio?.line?.id === 'service-coal'),
    ).toMatchObject([
      {
        kind: 'warning',
        radio: { role: 'driver', line: { vars: { partial: '1' } } },
      },
    ]);
    applyCommand(s, { type: 'service', consistId: c.id, kind: 'coal' });
    expect(c.service).toBeUndefined();
    expect(s.events.at(-1)?.message).toContain('leer');
  });

  it('rejects a saved coal transfer that does not match the crane phase', () => {
    const { s, c } = coalSupplySetup();
    applyCommand(s, { type: 'service', consistId: c.id, kind: 'coal' });
    for (let i = 0; i < 400; i++) tick(s);
    expect(validateSave(s)).toEqual(s);
    c.service!.coal!.delivered += 1;
    expect(() => validateSave(s)).toThrow('Kohledienst');
  });
});
