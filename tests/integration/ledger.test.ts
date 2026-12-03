import { describe, expect, it } from 'vitest';
import type { GameState, TimetableEntry } from '../../src/shared/types';
import { applyCommand, tick } from '../../src/simulation/engine';
import { createWorld } from '../../src/simulation/world';
import { validateSave } from '../../src/persistence/save';
import { upkeepRate } from '../../src/simulation/ledger';
import {
  COAL_DELIVERY_TIME,
  COAL_PRICE,
  FREIGHT_TARIFF,
  START_BALANCE,
  TRAIN_FEE,
  WATER_PRICE,
} from '../../src/simulation/prices';
import {
  deliverToNeighbour,
  loadAtNeighbour,
} from '../../src/simulation/economy-wagons';
import { chargeService } from '../../src/simulation/settlement';
import { freeCapacity, stock } from '../../src/simulation/economy-state';
import { LATE_THRESHOLD } from '../../src/simulation/timetable';
import { supplyCapacity } from '../../src/simulation/locomotive-classes';

function entries(s: GameState, category: string) {
  return s.ledger.entries.filter((e) => e.category === category);
}

function departedTrain(s: GameState, delay = 0): TimetableEntry {
  const entry: TimetableEntry = {
    service: 'passenger',
    number: 3301,
    category: 'P',
    plannedArrival: s.time - 600,
    plannedDeparture: s.time - 300,
    arrival: s.time - 600 + delay,
    departure: s.time - 300 + delay,
    stamped: null,
  };
  s.timetable.entries.push(entry);
  return entry;
}

function withoutCoalTransports() {
  const s = createWorld();
  s.economy.transports = s.economy.transports.filter((t) => t.to !== 'bw');
  s.orders = s.orders.filter((o) =>
    s.economy.transports.some((t) => t.id === o.transportId),
  );
  return s;
}

describe('Kassenbuch', () => {
  it('starts with the opening balance and books upkeep only for own vehicles while running', () => {
    const s = createWorld();
    expect(s.ledger.balance).toBe(START_BALANCE);
    const rate = upkeepRate(s);
    expect(rate).toBeGreaterThan(0);
    s.ledger.upkeepAt = s.time + 60;
    for (let i = 0; i < 1200; i++) tick(s);
    const [upkeep] = entries(s, 'Unterhalt');
    expect(upkeep.amount).toBeCloseTo((-rate * 60) / 86400, 2);
    expect(s.ledger.balance).toBeCloseTo(START_BALANCE + upkeep.amount, 6);
    s.paused = true;
    const due = s.ledger.upkeepDue;
    for (let i = 0; i < 2000; i++) tick(s);
    expect(s.ledger.upkeepDue).toBe(due);
    expect(validateSave(s)).toEqual(s);
  });

  it('pays a stamped train exactly once and halves the fee when it was late', () => {
    const s = createWorld();
    const entry = departedTrain(s);
    const stamp = { type: 'stampTrain', service: 'passenger', number: 3301 };
    applyCommand(s, stamp as never);
    applyCommand(s, stamp as never);
    expect(entries(s, 'Zugleistung')).toHaveLength(1);
    expect(entries(s, 'Zugleistung')[0].amount).toBe(TRAIN_FEE.passenger);
    expect(validateSave(validateSave(s))).toEqual(s);
    entry.number = 9999;
    const late = createWorld();
    departedTrain(late, LATE_THRESHOLD + 60);
    applyCommand(late, stamp as never);
    expect(entries(late, 'Zugleistung')[0].amount).toBe(
      TRAIN_FEE.passenger / 2,
    );
  });

  it('pays a wagon delivery to the neighbour once per order', () => {
    const s = createWorld();
    const o = s.orders.find((o) => o.operation === 'load')!;
    o.phase = 'ready';
    s.vehicles[o.vehicleId].load = o.amount;
    deliverToNeighbour(s, o);
    deliverToNeighbour(s, o);
    const freight = entries(s, 'Fracht');
    expect(freight).toHaveLength(1);
    expect(freight[0].amount).toBeCloseTo(
      o.amount * FREIGHT_TARIFF[o.commodity],
      6,
    );
    expect(freight[0].ref).toBe(`fracht:${o.id}`);
  });

  it('charges coal bought at the pit when an empty wagon is loaded for the Bw', () => {
    const s = createWorld();
    s.economy.transports = [
      {
        id: 'T90',
        demandId: 'B90',
        from: 'lindenau',
        to: 'bw',
        commodity: 'Kohle',
        amount: 15,
        assigned: 0,
        loaded: 0,
        delivered: 0,
        createdAt: s.time,
        cancelled: false,
        status: 'open',
        closedAt: null,
      },
    ];
    const wagon = Object.values(s.vehicles).find(
      (v) => v.model.startsWith('Om') && v.load === 0,
    )!;
    s.orders = s.orders.filter((o) => o.vehicleId !== wagon.id);
    const order = loadAtNeighbour(s, wagon)!;
    expect(order.commodity).toBe('Kohle');
    expect(entries(s, 'Kohle')[0].amount).toBe(-order.amount * COAL_PRICE.pit);
  });

  it('delivers ordered coal after two hours and counts it as inbound meanwhile', () => {
    const s = withoutCoalTransports();
    const free = freeCapacity(s, 'bw', 'Kohle');
    const before = stock(s, 'bw', 'Kohle');
    applyCommand(s, { type: 'orderCoal', amount: 5 });
    expect(entries(s, 'Kohle')[0].amount).toBe(-5 * COAL_PRICE.delivered);
    expect(freeCapacity(s, 'bw', 'Kohle')).toBeCloseTo(free - 5, 6);
    expect(validateSave(s)).toEqual(s);
    s.time += COAL_DELIVERY_TIME - 1;
    s.ledger.upkeepAt = s.time + 3600;
    for (let i = 0; i < 40; i++) tick(s);
    expect(stock(s, 'bw', 'Kohle')).toBeGreaterThanOrEqual(before + 5 - 1e-6);
    expect(s.ledger.coalDeliveries).toHaveLength(0);
  });

  it('refuses coal orders without room or money', () => {
    const s = withoutCoalTransports();
    s.ledger.balance = 100;
    applyCommand(s, { type: 'orderCoal', amount: 5 });
    expect(s.events.at(-1)?.message).toContain('Kassenbestand');
    s.ledger.balance = START_BALANCE;
    for (let i = 0; i < 10; i++)
      applyCommand(s, { type: 'orderCoal', amount: 10 });
    expect(freeCapacity(s, 'bw', 'Kohle')).toBeGreaterThanOrEqual(0);
    expect(s.events.at(-1)?.message).toContain('Platz');
  });

  it('charges water and repair for the own locomotive only', () => {
    const s = createWorld();
    const c = s.consists[0],
      lok = s.vehicles['lok-01'];
    const missing = supplyCapacity(lok).water - lok.water;
    chargeService(s, c, 'water');
    expect(entries(s, 'Wasser')[0].amount).toBeCloseTo(
      -Math.round((missing / 1000) * WATER_PRICE * 100) / 100,
      6,
    );
    chargeService(s, c, 'repair');
    expect(entries(s, 'Reparatur')[0].amount).toBeLessThan(0);
    lok.owner = 'Streckendienst Lindenau';
    chargeService(s, c, 'repair');
    expect(entries(s, 'Reparatur')).toHaveLength(1);
  });

  it('rejects a tampered balance', () => {
    const s = createWorld();
    const forged = structuredClone(s);
    forged.ledger.balance += 1000;
    expect(() => validateSave(forged)).toThrow('Kassenbuch');
  });
});
