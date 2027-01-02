import { startRegion } from '../../src/simulation/region-start';
import { startLinkedStations } from '../../src/linked/start';
import { selectPair } from '../../src/levels/network/linked-pair';
import { assignLoad } from '../helpers/freight-orders';
import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand } from '../../src/simulation/engine';
import { planEconomy } from '../../src/simulation/economy';
import { assignableWagons } from '../../src/simulation/wagon-assignment';
import { validateSave } from '../../src/persistence/save';
import { wagonNote } from '../../src/simulation/transfer-wagon-note';

it('lässt 45 t Schotter offen, bis der Spieler einem passenden Wagen 15 t zuweist', () => {
  const state = createWorld();
  const t = state.economy.transports.find((o) => o.commodity === 'Schotter')!;
  expect(t.amount).toBe(45);
  planEconomy(state);
  expect(t.assigned).toBe(0);
  expect(
    assignableWagons(state, t).map(({ vehicle, capacity }) => [
      vehicle.id,
      capacity,
    ]),
  ).toEqual([
    ['wagen-01', 15],
    ['wagen-02', 15],
    ['wagen-03', 15],
  ]);
  const send = (vehicleId: string, amount: number) =>
    applyCommand(state, {
      type: 'assignTransportWagon',
      transportId: t.id,
      vehicleId,
      amount,
    });
  send('wagen-04', 15);
  send('reserve-lindenau-60301', 15);
  send('wagen-01', 16);
  expect(t.assigned).toBe(0);
  const c = state.consists.find((other) =>
    other.vehicleIds.includes('wagen-01'),
  )!;
  send('wagen-01', 15);
  expect(t.amount - t.assigned).toBe(30);
  send('wagen-01', 5);
  expect(t.amount - t.assigned).toBe(30);
  expect(c.target).toBeNull();
  expect(state.reservations).toHaveLength(0);
  const order = state.orders.find((o) => o.vehicleId === 'wagen-01');
  expect(order).toMatchObject({
    operation: 'load',
    phase: 'pending',
    site: 'mine',
    to: 'lindenau',
    amount: 15,
  });
  expect(
    wagonNote(state, c, 'lindenau').find((w) => w.vehicleId === 'wagen-01'),
  ).toMatchObject({
    orderId: order?.id,
    setOut: true,
    destination: 'lindenau',
  });
  const loaded = validateSave(state);
  expect(loaded.orders.find((o) => o.vehicleId === 'wagen-01')).toEqual(order);
});

it('löst nur den ausgewählten leeren Wagen und hält die Restmenge offen', () => {
  const s = createWorld();
  const t = s.economy.transports.find((t) => t.commodity === 'Schotter')!;
  for (const id of ['wagen-01', 'wagen-02'])
    assignLoad(s, id, t.from, t.to, t.commodity);
  const old = s.vehicles['wagen-01'].orderId!;
  applyCommand(s, { type: 'releaseWagonAssignment', orderId: old });
  planEconomy(s);
  expect(t).toMatchObject({ amount: 45, assigned: 15, cancelled: false });
  expect(s.vehicles['wagen-01'].orderId).toBeNull();
  expect(s.vehicles['wagen-02'].orderId).not.toBeNull();
  assignLoad(s, 'wagen-01', t.from, t.to, t.commodity);
  applyCommand(s, { type: 'releaseWagonAssignment', orderId: old });
  expect(t.assigned).toBe(30);
  expect(validateSave(s).orders).toEqual(s.orders);
});

it('schützt Eingangsfracht, laufende Beladungen und die feste Menge der Rückfahrt', () => {
  const s = startRegion('kleinwalde');
  const wagon = s.vehicles['wagen-05'];
  const t = s.economy.transports.find((t) => t.commodity === 'Getreidesäcke')!;
  applyCommand(s, {
    type: 'assignTransportWagon',
    transportId: t.id,
    vehicleId: wagon.id,
    amount: 9,
  });
  expect(wagon.orderId).toBeNull();
  assignLoad(s, wagon.id, t.from, t.to, t.commodity);
  const o = s.orders.find((o) => o.vehicleId === wagon.id)!;
  o.phase = 'working';
  for (const order of [...s.orders])
    applyCommand(s, { type: 'releaseWagonAssignment', orderId: order.id });
  expect(s.orders).toHaveLength(3);
  expect(t.assigned).toBe(8);
});

it('stellt die Fracht zwischen Spielern ohne feste Wagen bereit', () => {
  const [home, port] = startLinkedStations(
    selectPair('falkenried', 'westhafen'),
  );
  const timber = home.state.vehicles.rungenwagen;
  const fish = port.state.vehicles['hafen-nm'];
  expect([timber.orderId, fish.orderId]).toEqual([null, null]);
  assignLoad(home.state, timber.id, 'saw', 'westhafen', 'Schnittholz');
  assignLoad(port.state, fish.id, 'k1', 'falkenried', 'Seefisch');
  expect(timber.orderId).not.toBeNull();
  expect(fish.orderId).not.toBeNull();
});
