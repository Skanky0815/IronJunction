import { expect, it } from 'vitest';
import { cargoReuseWorld } from '../../src/test-levels/levels/wagen-folgeauftrag';
import { startCargo, tickCargo } from '../../src/simulation/cargo';
import { assignTransportWagon } from '../../src/simulation/wagon-assignment';
import { planEconomy } from '../../src/simulation/economy';
import { storeState } from '../../src/simulation/economy-state';
import {
  createWagonOrder,
  deliverToNeighbour,
  departureReady,
} from '../../src/simulation/economy-wagons';
import { standardVariant } from '../../src/simulation/vehicle-variants';
import { wagonVehicle } from '../../src/simulation/wagon-vehicles';
import { cargoSpec, wagonClasses } from '../../src/simulation/wagon-classes';

function atSaw(key: string, brakeCab: boolean) {
  const s = cargoReuseWorld();
  tickCargo(s, 3);
  const c = s.consists.find((c) => c.vehicleIds.includes('wagen-04'))!;
  const model = wagonClasses.find((c) => c.key === key)!;
  const v = wagonVehicle(model, s.vehicles['wagen-04'], {
    ...standardVariant,
    brakeCab,
  });
  s.vehicles[v.id] = v;
  c.vehicleIds = [v.id];
  const store = storeState(s, 'saw', 'Schnittholz')!;
  store.amount += 6;
  store.produced += 6;
  planEconomy(s);
  const t = s.economy.transports.find((t) => t.commodity === 'Schnittholz')!;
  return { s, c, v, t, model };
}

it.each([
  ['g', false],
  ['g', true],
  ['gml', false],
  ['gmlcab', true],
  ['iic13', true],
] as const)(
  'schließt %s mit Bremserhaus=%s von Schnittholz aus',
  (key, cab) => {
    const { s, c, v, t, model } = atSaw(key, cab);
    expect(model.loads).not.toContain('Schnittholz');
    expect(model.info).not.toContain('Schnittholz');
    expect(cargoSpec(v.model, 'Stückgut')).toBeTruthy();
    expect(v.orderId).toBeNull();
    expect(() => createWagonOrder(s, v, t, 10)).toThrow(/Wagenbauart/);
    expect(() => startCargo(s, c)).toThrow();
    expect(t).toMatchObject({ assigned: 0, status: 'open' });
  },
);

it.each([
  ['smlru', false],
  ['ssml', true],
] as const)('belädt %s und liefert die Bretter an Westhafen', (key, cab) => {
  const { s, c, v, t } = atSaw(key, cab);
  assignTransportWagon(s, t.id, v.id, t.amount);
  const order = s.orders.find((o) => o.vehicleId === v.id)!;
  expect(startCargo(s, c)).toBe(1);
  tickCargo(s, order.duration);
  expect(departureReady(s, v.id)).toBe(true);
  expect(v.load).toBe(t.amount);
  deliverToNeighbour(s, order);
  expect(t.delivered).toBe(t.amount);
});
