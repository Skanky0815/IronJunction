import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand } from '../../src/simulation/engine';
import { planEconomy } from '../../src/simulation/economy';
import { assignableWagons } from '../../src/simulation/wagon-assignment';
import { validateSave } from '../../src/persistence/save';
import { wagonNote } from '../../src/simulation/transfer-wagon-note';

it('lässt 20 t Schotter offen, bis der Spieler einem passenden Wagen 15 t zuweist', () => {
  const state = createWorld();
  const t = state.economy.transports.find((o) => o.commodity === 'Schotter')!;
  t.amount = 20;
  const demand = state.economy.demands.find((d) => d.id === t.demandId)!;
  demand.amount = 20;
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
  expect(t.amount - t.assigned).toBe(5);
  send('wagen-01', 5);
  expect(t.amount - t.assigned).toBe(5);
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
