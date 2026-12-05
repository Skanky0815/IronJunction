import { runUntil } from '../helpers/scenario';
import { finishOrders } from '../helpers/cargo';
import { describe, expect, it } from 'vitest';
import { applyCommand } from '../../src/simulation/engine';
import { createWorld } from '../../src/simulation/world';
import { wagonClasses } from '../../src/simulation/wagon-classes';
import { offers, offerFor } from '../../src/simulation/procurement';
import { book, upkeepRate } from '../../src/simulation/ledger';
import { validateSave } from '../../src/persistence/save';
import { compartmentCoachGameSetup } from '../../src/review/compartment-coach-game-setup';

const variants = [
  ['ab3', 19800, 6],
  ['b3', 18700, 5.5],
  ['bc3', 18300, 5.5],
  ['c3', 18700, 5.5],
  ['d3', 18700, 5.5],
  ['cc', 37400, 11],
  ['abc4', 37400, 11],
] as const;

function richWorld() {
  const s = createWorld();
  book(s, 'Fracht', 200000, 'Testguthaben');
  return s;
}

describe('Beschaffung der Abteilwagen', () => {
  it('offers all seven supported coach types at coach prices', () => {
    const list = offers().filter(
      (o) =>
        o.kind === 'coach' &&
        wagonClasses.find((c) => c.model === o.model)?.shape === 'compartment',
    );
    expect(
      list.map((o) => wagonClasses.find((c) => c.model === o.model)!.key),
    ).toEqual(variants.map(([key]) => key));
    for (const [key, price, upkeep] of variants) {
      const c = wagonClasses.find((c) => c.key === key)!;
      expect(offerFor(c.model)).toMatchObject({ price, upkeep, kind: 'coach' });
    }
  });

  it.each(variants)(
    'buys, saves and delivers %s empty with its proper dimensions and upkeep',
    (key, price, upkeep) => {
      const s = richWorld(),
        c = wagonClasses.find((c) => c.key === key)!;
      applyCommand(s, { type: 'buyVehicle', model: c.model });
      expect(s.purchases).toHaveLength(1);
      expect(s.ledger.balance).toBe(225000 - price);
      expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
      const priorUpkeep = upkeepRate(s);
      applyCommand(s, { type: 'requestFreight' });
      expect(
        s.consists.find((c) => c.id === 'uebergabe')!.vehicleIds,
      ).toContain('kauf-1');
      expect(s.vehicles['kauf-1']).toMatchObject({
        model: c.model,
        kind: 'coach',
        length: c.length,
        weight: c.weight,
        brakeCab: true,
        owner: 'Rail & Freight',
        load: 0,
        capacity: 0,
        cargo: 'Leer',
        orderId: null,
        purchaseCost: price,
        operatingCost: upkeep,
      });
      expect(s.orders.some((o) => o.vehicleId === 'kauf-1')).toBe(false);
      expect(s.ledger.totals.Beschaffung).toBe(-price);
      expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
      expect(upkeepRate(s) - priorUpkeep).toBe(upkeep);
    },
  );

  it('refuses another coach once the remaining money is insufficient', () => {
    const s = createWorld(),
      model = wagonClasses.find((c) => c.key === 'b3')!.model;
    applyCommand(s, { type: 'buyVehicle', model });
    applyCommand(s, { type: 'buyVehicle', model });
    expect(s.purchases).toHaveLength(1);
    expect(s.ledger.balance).toBe(6300);
    expect(s.events.at(-1)?.message).toContain('Kassenbestand');
  });

  it('keeps unshipped coaches pending without losing or charging them twice', () => {
    const s = richWorld(),
      model = wagonClasses.find((c) => c.key === 'c3')!.model;
    for (let i = 0; i < 10; i++) applyCommand(s, { type: 'buyVehicle', model });
    applyCommand(s, { type: 'requestFreight' });
    const delivered = s.purchases.filter((p) => p.visit === 1);
    expect(delivered.length).toBeGreaterThan(0);
    expect(delivered.length).toBeLessThan(10);
    expect(
      Object.values(s.vehicles).filter((v) => v.id.startsWith('kauf-')),
    ).toHaveLength(delivered.length);
    expect(s.ledger.totals.Beschaffung).toBe(-187000);
    expect(validateSave(s)).toEqual(s);
  });

  it('couples an own coach for return and preserves it through collection and the next visit', () => {
    const s = richWorld();
    const model = wagonClasses.find((c) => c.key === 'ab3')!.model;
    applyCommand(s, { type: 'buyVehicle', model });
    applyCommand(s, { type: 'reverse', consistId: 'c1' });
    applyCommand(s, { type: 'switch', switchId: 'W07' });
    applyCommand(s, {
      type: 'move',
      consistId: 'c1',
      edgeId: 'depot',
      distance: s.network.edges.depot.geometry.length - 20,
    });
    runUntil(s, (s) => s.consists[0].target === null);
    applyCommand(s, { type: 'releaseRoute', routeId: 'F-c1' });
    applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
    applyCommand(s, { type: 'requestFreight' });
    runUntil(s, (s) => s.freight?.phase === 'waiting');
    expect(validateSave(s)).toEqual(s);
    const cars = s.consists.find((c) => c.vehicleIds.includes('kauf-1'))!;
    finishOrders(s, cars.vehicleIds);
    applyCommand(s, { type: 'readyFreight', consistId: cars.id });
    expect(s.freight!.phase).toBe('collecting');
    expect(validateSave(s)).toEqual(s);
    runUntil(s, (s) => s.freight?.phase === 'departing');
    expect(validateSave(s)).toEqual(s);
    runUntil(s, (s) => s.freight?.phase === 'complete');
    expect(s.freight!.history[0].outboundIds).toContain('kauf-1');
    expect(validateSave(s)).toEqual(s);
    s.time = s.freight!.availableAt;
    applyCommand(s, { type: 'requestFreight' });
    expect(
      s.consists.filter((c) => c.vehicleIds.includes('kauf-1')),
    ).toHaveLength(1);
    expect(s.consists.find((c) => c.id === 'lindenau-1')!.vehicleIds).toContain(
      'kauf-1',
    );
    expect(s.ledger.totals.Beschaffung).toBe(-19800);
  });

  it('keeps the regular passenger train at Pw3 behind the engine plus B3/CC/ABC4/D3', () => {
    const s = compartmentCoachGameSetup();
    const train = s.consists.find((c) => c.id === 'personenzug')!;
    expect(
      train.vehicleIds.filter((id) => s.vehicles[id].kind === 'coach'),
    ).toHaveLength(5);
    expect(
      train.vehicleIds
        .map(
          (id) =>
            wagonClasses.find((c) => c.model === s.vehicles[id].model)?.key,
        )
        .filter(Boolean),
    ).toEqual(['pw3', 'b3', 'cc', 'abc4', 'd3']);
    expect(validateSave(s)).toEqual(s);
  });
});
