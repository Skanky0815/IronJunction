import { afterEach, describe, expect, it } from 'vitest';
import type { GameState, TransportOrder } from '../../src/shared/types';
import { tick } from '../../src/simulation/engine';
import { createWorld } from '../../src/simulation/world';
import { wagonClasses } from '../../src/simulation/wagon-classes';
import { wagonVehicle } from '../../src/simulation/wagon-vehicles';
import { loadNeighbourOrder } from '../../src/simulation/economy-wagons';
import { nextEconomyId, storeState } from '../../src/simulation/economy-state';
import { loadingZone } from '../../src/simulation/loading-zones';
import { industry } from '../../src/simulation/industries';
import { COUPLER_GAP } from '../../src/simulation/track';

const HOUR = 3600;
const saw = industry('saw', createWorld());
const sawGangs = saw.unloadGangs;

afterEach(() => {
  saw.unloadGangs = sawGangs;
});

function transport(s: GameState): TransportOrder {
  const t: TransportOrder = {
    id: nextEconomyId(s, 'T'),
    demandId: nextEconomyId(s, 'D'),
    from: 'lindenau',
    to: 'saw',
    commodity: 'Rundholz',
    amount: 12,
    assigned: 0,
    loaded: 0,
    delivered: 0,
    createdAt: s.time,
    cancelled: false,
    status: 'open',
    closedAt: null,
  };
  s.economy.transports.push(t);
  return t;
}

function fiveOmk() {
  const s = createWorld();
  s.time = 9 * HOUR;
  const omk = wagonClasses.find((c) => c.key === 'omk')!;
  const zone = loadingZone(s.network, 'sawLogs');
  let head = zone.high - 0.5;
  const ids: string[] = [];
  for (let i = 0; i < 5; i++) {
    const id = `balance-${i + 1}`;
    const v = wagonVehicle(
      omk,
      { id, number: `Omk ${i + 1}`, owner: 'Rail & Freight' },
      { brakeCab: false, livery: 'standard', weathering: 0 },
    );
    s.vehicles[id] = v;
    loadNeighbourOrder(s, v, transport(s), 12);
    s.consists.push({
      ...s.consists[0],
      id,
      vehicleIds: [id],
      path: [{ edgeId: 'sawLogs', direction: 1 }],
      head,
      target: null,
      speed: 0,
      acceleration: 0,
      status: '',
    });
    head -= v.length + COUPLER_GAP;
    ids.push(id);
  }
  const logs = storeState(s, 'saw', 'Rundholz')!;
  logs.amount = 0;
  return { s, ids };
}

function finishTimes(gangs: number) {
  saw.unloadGangs = gangs;
  const { s, ids } = fiveOmk();
  const orders = s.orders.filter((o) => ids.includes(o.vehicleId));
  const done = new Map<string, number>();
  for (let i = 0; i < 4 * HOUR * 20 && done.size < 5; i++) {
    tick(s);
    for (const o of orders)
      if (o.phase === 'ready' && !done.has(o.id)) done.set(o.id, s.time);
  }
  return [...done.values()].sort((a, b) => a - b);
}

const clock = (t: number) =>
  `${Math.floor(t / HOUR)}:${String(Math.floor((t % HOUR) / 60)).padStart(2, '0')}`;

describe('Balancing der Entladekolonnen', () => {
  it('finishes five Omk in waves of 2/2/1 with two gangs', () => {
    const times = finishTimes(2).map(clock);
    expect(times).toEqual(['9:57', '9:57', '10:49', '10:49', '11:41']);
  });

  it('finishes five Omk in waves of 3/2 with three gangs', () => {
    const times = finishTimes(3).map(clock);
    expect(times).toEqual(['9:57', '9:57', '9:57', '10:49', '10:49']);
  });

  it('frees the gangs of a full store so a ready wagon elsewhere moves up', () => {
    const { s, ids } = fiveOmk();
    const goods = s.consists.find((c) => c.vehicleIds.includes('wagen-04'))!;
    goods.path = [{ edgeId: 'saw', direction: 1 }];
    goods.head = loadingZone(s.network, 'saw').high - 0.3;
    s.consists = s.consists.filter((c) => !ids.slice(1).includes(c.id));
    const stueck = storeState(s, 'saw', 'Stückgut')!;
    const capacity = saw.stores.find(
      (x) => x.commodity === 'Stückgut',
    )!.capacity;
    stueck.amount = capacity - 4;
    const logs = s.orders.find((o) => o.vehicleId === ids[0])!;
    logs.parkedAt = Math.floor(s.time) + 60;
    for (let i = 0; i < 40 * 60 * 20; i++) {
      tick(s);
      expect(stueck.amount).toBeLessThanOrEqual(capacity + 1e-6);
    }
    const stuck = s.orders.filter((o) =>
      ['wagen-04', 'wagen-05', 'wagen-06'].includes(o.vehicleId),
    );
    expect(stuck.every((o) => o.phase === 'pending')).toBe(true);
    expect(stuck.some((o) => o.remaining < o.duration)).toBe(true);
    expect(logs.phase).toBe('working');
  });
});
