import { syncCargoVehicle } from '../../simulation/economy-wagons';
import { storeState } from '../../simulation/economy-state';
import { updateTransports } from '../../simulation/economy-transport';
import type { GameState } from '../../shared/types';
import { assignFixtureWagons } from '../loading-world';
import { createWorld } from '../../simulation/world';
import { wagonClasses } from '../../simulation/wagon-classes';
import { wagonVehicle } from '../../simulation/wagon-vehicles';
import { standardVariant } from '../../simulation/vehicle-variants';
import { parked, type TestLevel } from '../kit';

export function formationReviewState() {
  const s = createWorld();
  assignFixtureWagons(s);
  const c = s.consists.find((c) => c.id === 'c1')!;
  const wagons = s.consists.find((c) => c.id === 'c3')!;
  c.vehicleIds.push(...wagons.vehicleIds);
  c.path = [{ edgeId: 'g3', direction: 1 }];
  c.head = 350;
  s.consists = s.consists.filter((train) => train !== wagons);
  const g = wagonClasses.find((v) => v.key === 'g')!;
  for (const id of wagons.vehicleIds)
    s.vehicles[id] = wagonVehicle(
      g,
      { id, number: s.vehicles[id].number, owner: s.vehicles[id].owner },
      { ...standardVariant, brakeCab: true },
    );
  s.orders = s.orders.filter((o) => !wagons.vehicleIds.includes(o.vehicleId));
  reservePwg(s);
  readyOpenWagons(s);
  s.interlockingMode = 'automatic';
  s.paused = true;
  return s;
}

export const level: TestLevel = {
  id: 'zugbildung',
  title: { name: 'Testebene', kind: 'Übergabe · Zugbildung und Bremser' },
  build: formationReviewState,
};

function reservePwg(s: GameState) {
  const pwg = wagonVehicle(
    wagonClasses.find((v) => v.key === 'pwg')!,
    {
      id: 'formation-pwg',
      number: 'Pwg · Reserve',
      owner: s.vehicles['lok-01'].owner,
    },
  );
  s.vehicles[pwg.id] = pwg;
  s.consists.push(
    parked('formation-reserve', [pwg.id], 'g4', 300, 'Pwg zum Einreihen'),
  );
}

function readyOpenWagons(s: GameState) {
  for (const order of s.orders) {
    if (!['wagen-01', 'wagen-02', 'wagen-03'].includes(order.vehicleId))
      continue;
    if (order.operation !== 'load') continue;
    const vehicle = s.vehicles[order.vehicleId];
    const delta = order.amount - vehicle.load;
    storeState(s, order.from, order.commodity)!.amount -= delta;
    const transport = s.economy.transports.find(
      (t) => t.id === order.transportId,
    );
    if (transport) transport.loaded += delta;
    vehicle.load = order.amount;
    order.phase = 'ready';
    order.remaining = 0;
    syncCargoVehicle(vehicle, order, s);
  }
  updateTransports(s);
}
