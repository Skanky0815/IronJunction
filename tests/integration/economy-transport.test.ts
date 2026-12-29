import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { planEconomy } from '../../src/simulation/economy';
import { missingWagons } from '../../src/simulation/economy-assign';
import { assignableWagons } from '../../src/simulation/wagon-assignment';
import {
  available,
  freeCapacity,
  inboundTo,
  reservedAt,
  stock,
  storeState,
} from '../../src/simulation/economy-state';
import { deliverToNeighbour } from '../../src/simulation/economy-wagons';
import { validateSave } from '../../src/persistence/save';
import type { GameState } from '../../src/shared/types';
import { finishOrders } from '../helpers/cargo';

const gravel = (s: GameState) =>
  s.economy.transports.find((t) => t.from === 'mine')!;

describe('Warenbedarfe und Transportaufträge', () => {
  it('leitet aus Beständen nachvollziehbare Bedarfe und Transporte ab', () => {
    const s = createWorld();
    const summary = s.economy.transports.map((t) => [
      t.from,
      t.to,
      t.commodity,
      t.amount,
    ]);
    expect(summary).toEqual([
      ['lindenau', 'saw', 'Stückgut', 24],
      ['lindenau', 'saw', 'Rundholz', 50],
      ['saw', 'westhafen', 'Schnittholz', 8],
      ['mine', 'lindenau', 'Schotter', 45],
      ['lindenau', 'goodsShed', 'Stückgut', 22],
      ['westhafen', 'goodsShed', 'Seefisch', 15],
      ['lindenau', 'bw', 'Kohle', 10],
    ]);
    expect(
      s.economy.demands.map((d) => [
        d.industryId,
        d.commodity,
        d.kind,
        d.amount,
      ]),
    ).toEqual([
      ['saw', 'Stückgut', 'receive', 24],
      ['saw', 'Rundholz', 'receive', 50],
      ['saw', 'Schnittholz', 'dispatch', 8],
      ['mine', 'Schotter', 'dispatch', 45],
      ['goodsShed', 'Stückgut', 'receive', 22],
      ['goodsShed', 'Seefisch', 'receive', 15],
      ['bw', 'Kohle', 'receive', 10],
    ]);
    expect(
      s.economy.demands.every((d) =>
        s.economy.transports.some((t) => t.demandId === d.id),
      ),
    ).toBe(true);
    expect(reservedAt(s, 'mine', 'Schotter')).toBe(45);
    expect(available(s, 'mine', 'Schotter')).toBe(0);
    expect(inboundTo(s, 'lindenau', 'Schotter')).toBe(45);
  });

  it('erzeugt bei wiederholter Planung und nach dem Laden keine doppelten Aufträge', () => {
    const s = createWorld();
    const before = structuredClone(s.economy);
    for (let i = 0; i < 20; i++) planEconomy(s);
    expect(s.economy.transports).toEqual(before.transports);
    expect(s.economy.demands).toEqual(before.demands);
    const loaded = validateSave(s);
    planEconomy(loaded);
    expect(loaded.economy.transports).toHaveLength(before.transports.length);
  });

  it('ergänzt weitere Schottermengen im offenen Transport mit bestehender Wagenzuweisung', () => {
    const s = createWorld();
    const t = gravel(s);
    t.amount = 20;
    applyCommand(s, {
      type: 'assignTransportWagon',
      transportId: t.id,
      vehicleId: 'wagen-01',
      amount: 15,
    });
    const load = s.orders.find((o) => o.vehicleId === 'wagen-01')!;
    planEconomy(s);
    expect(
      s.economy.transports.filter((o) => o.demandId === t.demandId),
    ).toEqual([t]);
    expect(t).toMatchObject({ amount: 45, assigned: 15 });
    expect(s.orders.find((o) => o.vehicleId === 'wagen-01')).toBe(load);
    expect(load).toMatchObject({ amount: 15, transportId: t.id });
    expect(reservedAt(s, 'mine', 'Schotter')).toBe(45);
    expect(validateSave(s)).toEqual(s);
  });

  it('ordnet einem Transport mehrere Wagen zu und meldet fehlende Wagen', () => {
    const s = createWorld();
    const t = gravel(s);
    for (const vehicleId of ['wagen-01', 'wagen-02', 'wagen-03'])
      applyCommand(s, {
        type: 'assignTransportWagon',
        transportId: t.id,
        vehicleId,
        amount: 15,
      });
    const orders = s.orders.filter((o) => o.transportId === t.id);
    expect(orders.map((o) => o.vehicleId)).toEqual([
      'wagen-01',
      'wagen-02',
      'wagen-03',
    ]);
    expect(t.assigned).toBe(45);
    expect(t.status).toBe('dispatched');
    expect(missingWagons(s, t)).toBeNull();
    const boards = storeState(s, 'saw', 'Schnittholz')!;
    boards.amount += 6;
    boards.produced += 6;
    planEconomy(s);
    const timber = s.economy.transports.find(
      (x) => x.commodity === 'Schnittholz',
    )!;
    expect(timber).toMatchObject({ from: 'saw', to: 'westhafen', amount: 14 });
    expect(assignableWagons(s, timber)).toEqual([]);
    expect(missingWagons(s, timber)).toEqual({
      count: 1,
      marks: ['SSml', 'Sml (Ru)'],
    });
  });

  it('erfüllt Transporte teilweise und bucht die Ankunft im Ziellager', () => {
    const s = createWorld();
    const t = gravel(s);
    const before = stock(s, 'lindenau', 'Schotter');
    for (const vehicleId of ['wagen-01', 'wagen-02', 'wagen-03'])
      applyCommand(s, {
        type: 'assignTransportWagon',
        transportId: t.id,
        vehicleId,
        amount: 15,
      });
    finishOrders(s, ['wagen-01', 'wagen-02', 'wagen-03']);
    expect(t.status).toBe('inTransit');
    expect(stock(s, 'mine', 'Schotter')).toBe(0);
    for (const o of s.orders.filter(
      (o) => o.transportId === t.id && o.vehicleId !== 'wagen-03',
    ))
      deliverToNeighbour(s, o);
    planEconomy(s);
    expect(t.status).toBe('partial');
    expect(t.delivered).toBe(30);
    expect(stock(s, 'lindenau', 'Schotter')).toBe(before + 30);
    expect(
      ['wagen-01', 'wagen-02', 'wagen-03'].map((id) => s.vehicles[id].load),
    ).toEqual([0, 0, 15]);
  });

  it('gibt Reservierungen beim Abbruch kontrolliert frei', () => {
    const s = createWorld();
    const t = gravel(s);
    applyCommand(s, { type: 'cancelTransport', transportId: t.id });
    expect(t).toMatchObject({ status: 'cancelled', amount: 0 });
    expect(reservedAt(s, 'mine', 'Schotter')).toBe(0);
    expect(s.orders.some((o) => o.transportId === t.id)).toBe(false);
    expect(s.vehicles['wagen-01']).toMatchObject({
      orderId: null,
      destination: null,
    });
    expect(freeCapacity(s, 'lindenau', 'Schotter')).toBe(160);
    planEconomy(s);
    expect(
      s.economy.transports.filter((x) => x.from === 'mine' && !x.cancelled),
    ).toHaveLength(0);
    expect(
      s.economy.demands.some(
        (d) => d.industryId === 'lindenau' && d.status === 'open',
      ),
    ).toBe(true);
    applyCommand(s, { type: 'cancelTransport', transportId: t.id });
    expect(s.events.at(-1)!.message).toContain('abgeschlossen');
    expect(validateSave(s)).toEqual(s);
  });

  it('behält bereits verladene Ware beim Abbruch im Wagen', () => {
    const s = createWorld();
    const parcels = s.economy.transports[0];
    applyCommand(s, { type: 'cancelTransport', transportId: parcels.id });
    expect(parcels.amount).toBe(24);
    expect(s.vehicles['wagen-04'].load).toBe(8);
    expect(s.orders.filter((o) => o.transportId === parcels.id)).toHaveLength(
      3,
    );
    expect(validateSave(s)).toEqual(s);
  });

  it('bleibt nach Speichern und Laden deterministisch', () => {
    const s = createWorld();
    for (let i = 0; i < 6 * 60; i++) tick(s, 10);
    const loaded = validateSave(s);
    for (let i = 0; i < 6 * 60; i++) {
      tick(s, 10);
      tick(loaded, 10);
    }
    expect(loaded).toEqual(s);
    expect(validateSave(s)).toEqual(s);
  });
});
