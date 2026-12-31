import { loadingZone } from '../../src/simulation/loading-zones';
import { cargoReuseWorld } from '../../src/test-levels/levels/wagen-folgeauftrag';
import { tick } from '../../src/simulation/engine';
import { planEconomy } from '../../src/simulation/economy';
import { nextEconomyId, storeState } from '../../src/simulation/economy-state';
import { syncCargoVehicle } from '../../src/simulation/economy-wagons';
import { updateTransports } from '../../src/simulation/economy-transport';
import { tickCargo } from '../../src/simulation/cargo';
import { handlingDuration } from '../../src/simulation/cargo-handling';
import type { CargoOrder } from '../../src/shared/types';

export function legacyTimber(elapsed = 60) {
  const s = cargoReuseWorld();
  const store = storeState(s, 'saw', 'Schnittholz')!;
  store.amount += 6;
  store.produced += 6;
  planEconomy(s);
  for (let i = 0; i < 60; i++) tick(s);
  const t = s.economy.transports.find((t) => t.commodity === 'Schnittholz')!;
  const v = s.vehicles['wagen-04'];
  const train = s.consists.find((c) => c.vehicleIds.includes(v.id))!;
  train.head = loadingZone(s.network, 'saw', 'Schnittholz').high - 1;
  const work = {
    commodity: 'Schnittholz',
    operation: 'load',
    amount: 12,
  } as const;
  const duration = handlingDuration(work)!;
  const order: CargoOrder = {
    ...work,
    id: nextEconomyId(s, 'W'),
    vehicleId: v.id,
    transportId: t.id,
    from: t.from,
    to: t.to,
    site: 'saw',
    duration,
    remaining: duration,
    phase: 'working',
  };
  t.assigned += order.amount;
  s.orders.push(order);
  syncCargoVehicle(v, order, s);
  tickCargo(s, elapsed);
  order.phase = 'pending';
  updateTransports(s);
  return s;
}
