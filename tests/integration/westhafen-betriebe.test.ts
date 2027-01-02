import { assignLoad } from '../helpers/freight-orders';
import { expect, it } from 'vitest';
import { planEconomy } from '../../src/simulation/economy';
import { applyCommand } from '../../src/simulation/engine';
import { westhafen } from '../../src/simulation/westhafen';
import { inZone, tickCargo } from '../../src/simulation/cargo';
import { dispatchHarbourLoads } from '../../src/simulation/westhafen-cargo';
import { loadingZone } from '../../src/simulation/loading-zones';
import { stock } from '../../src/simulation/economy-state';
import { releaseUnloadedWagons } from '../../src/simulation/cargo-release';
import {
  tickParkedCargo,
  PARKED_CARGO_DELAY,
} from '../../src/simulation/parked-cargo';

function assignedHarbour() {
  const s = westhafen();
  for (const [id, from] of [
    ['hafen-nm', 'k1'],
    ['hafen-sml', 'f1'],
    ['wagen-04', 'f2'],
    ['wagen-01', 'k2'],
    ['wagen-02', 'k2'],
    ['wagen-05', 'l1'],
  ])
    assignLoad(s, id, from, 'g4');
  tickParkedCargo(s, 0.05);
  return s;
}

it('verteilt die fünf Hafenladungen von Hand auf sechs passende Wagen', () => {
  const s = assignedHarbour();
  expect(s.economy.transports.map((t) => [t.from, t.to, t.assigned])).toEqual([
    ['k1', 'g4', 15],
    ['f1', 'g4', 14],
    ['f2', 'g4', 12],
    ['k2', 'g4', 30],
    ['l1', 'g4', 10],
    ['k2', 'bw', 0],
    ['k2', 'falkenried', 0],
  ]);
  expect(new Set(s.orders.map((o) => o.vehicleId)).size).toBe(6);
  expect(
    s.orders
      .filter((o) => inZone(s, o))
      .map((o) => o.site)
      .sort(),
  ).toEqual(['f1', 'f2', 'k1', 'l1']);
});
it('führt den Fischwagen nach der Beladung mit demselben Auftrag bis zur Entladung am Ladehof', () => {
  const s = assignedHarbour();
  const o = s.orders.find((x) => x.site === 'k1')!;
  const train = s.consists.find((c) => c.vehicleIds.includes(o.vehicleId))!;
  const v = s.vehicles[o.vehicleId];
  s.time += PARKED_CARGO_DELAY;
  tickParkedCargo(s, 1);
  tickCargo(s, o.duration);
  dispatchHarbourLoads(s);
  expect(o).toMatchObject({
    site: 'g4',
    operation: 'unload',
    phase: 'pending',
  });
  expect(v.load).toBe(15);
  expect(stock(s, 'k1', 'Seefisch')).toBe(0);
  const before = stock(s, 'g4', 'Seefisch');
  train.path = [{ edgeId: 'g4', direction: 1 }];
  train.head = loadingZone(s.network, 'g4').high - 2;
  s.time++;
  tickParkedCargo(s, 1);
  s.time += PARKED_CARGO_DELAY;
  tickParkedCargo(s, 1);
  tickCargo(s, o.duration);
  releaseUnloadedWagons(s);
  expect(stock(s, 'g4', 'Seefisch')).toBeCloseTo(before + 15);
  expect(v.load).toBe(0);
  expect(v.orderId).toBeNull();
  expect(
    s.economy.transports.find((t) => t.id === o.transportId)?.delivered,
  ).toBeCloseTo(15);
  planEconomy(s);
  expect(v.orderId).toBeNull();
  applyCommand(s, {
    type: 'assignWagonSource',
    vehicleId: v.id,
    from: 'k1',
    to: 'g4',
    commodity: 'Seefisch',
  });
  expect(s.orders.find((order) => order.vehicleId === v.id)).toMatchObject({
    operation: 'load',
    site: 'k1',
  });
});

it.each([
  ['f1', 'f1a', 'fz'],
  ['k1', 'k1a', 'kz'],
] as const)('hält die Weiche auf %s frei', (site, lead, node) => {
  const s = assignedHarbour();
  const order = s.orders.find((o) => o.site === site)!;
  const train = s.consists.find((c) => c.vehicleIds.includes(order.vehicleId))!;
  const n = s.network;
  const sw = n.switches.find((w) => w.nodeId === node)!;
  const clearance = n.turnouts.find((t) => t.switchId === sw.id)!.clearance;
  const north = loadingZone(n, lead),
    south = loadingZone(n, site);
  expect(north.high).toBeLessThanOrEqual(
    n.edges[lead].geometry.length - clearance[lead],
  );
  expect(south.low).toBeGreaterThanOrEqual(clearance[site]);
  train.path = [{ edgeId: lead, direction: 1 }];
  train.head = north.high - 1;
  expect(inZone(s, order)).toBe(true);
  train.head = north.high + 1;
  expect(inZone(s, order)).toBe(false);
  train.path.push({ edgeId: site, direction: 1 });
  train.head = n.edges[lead].geometry.length + 3;
  expect(inZone(s, order)).toBe(false);
  train.path = [{ edgeId: site, direction: 1 }];
  train.head = south.low + s.vehicles[order.vehicleId].length - 1;
  expect(inZone(s, order)).toBe(false);
  train.head += 2;
  expect(inZone(s, order)).toBe(true);
});

it('nutzt die Speicherfront bis zur Weichenfreigrenze auf F2 und L1', () => {
  const s = assignedHarbour();
  for (const site of ['f2', 'l1'] as const) {
    const { low, high } = loadingZone(s.network, site);
    expect(high - low).toBeGreaterThan(220);
    const order = s.orders.find((o) => o.site === site)!;
    const c = s.consists.find((c) => c.vehicleIds.includes(order.vehicleId))!;
    c.head = low + s.vehicles[order.vehicleId].length + 1;
    expect(inZone(s, order)).toBe(true);
    c.head -= 2;
    expect(inZone(s, order)).toBe(false);
  }
});
it('belädt auf K2 und K3 gleichzeitig aus demselben Bansen', () => {
  const s = assignedHarbour();
  const orders = s.orders.filter((o) => o.commodity === 'Kohle');
  const c = s.consists.find((c) => c.id === 'offene')!;
  c.vehicleIds = [orders[0].vehicleId];
  const other = {
    ...c,
    id: 'zweiter-kohlewagen',
    vehicleIds: [orders[1].vehicleId],
  };
  s.consists.push(other);
  for (const [train, site] of [
    [c, 'k2'],
    [other, 'k3'],
  ] as const) {
    train.path = [{ edgeId: site, direction: 1 }];
    train.head = loadingZone(s.network, site).high - 1;
  }
  s.time++;
  tickParkedCargo(s, 1);
  s.time += PARKED_CARGO_DELAY;
  tickParkedCargo(s, 1);
  expect(orders.map((o) => o.phase)).toEqual(['working', 'working']);
  const before = stock(s, 'k2', 'Kohle');
  tickCargo(s, orders[0].duration);
  expect(stock(s, 'k2', 'Kohle')).toBeCloseTo(before - 30);
  expect(orders.map((o) => s.vehicles[o.vehicleId].load)).toEqual([15, 15]);
});
