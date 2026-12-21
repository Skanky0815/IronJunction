import { LOADING_START } from '../loading-world';
import type { GameState, TransportOrder, Vehicle } from '../../shared/types';
import {
  createWagonOrder,
  syncCargoVehicle,
} from '../../simulation/economy-wagons';
import { startCargo, tickCargo } from '../../simulation/cargo';
import { loadingZone } from '../../simulation/loading-zones';
import {
  falkenriedFleet,
  levelNetwork,
  levelState,
  parked,
  straight,
} from '../kit';
import type { TestLevel } from '../kit';

function demand(s: GameState, id: string) {
  s.economy.demands.push({
    id,
    industryId: 'saw',
    commodity: 'Stückgut',
    kind: 'dispatch',
    amount: 2,
    createdAt: s.time,
    status: 'open',
    closedAt: null,
  });
}

function transport(s: GameState, vehicle: Vehicle): TransportOrder {
  const id = `probe-${vehicle.id}`;
  demand(s, id);
  const task: TransportOrder = {
    id,
    demandId: id,
    from: 'saw',
    to: 'lindenau',
    commodity: 'Stückgut',
    amount: 2,
    assigned: 0,
    loaded: 0,
    delivered: 0,
    createdAt: s.time,
    cancelled: false,
    status: 'open',
    closedAt: null,
  };
  s.economy.transports.push(task);
  return task;
}

function prepare(s: GameState, vehicle: Vehicle, finish: boolean) {
  const order = createWagonOrder(s, vehicle, transport(s, vehicle), 2);
  syncCargoVehicle(vehicle, order, s);
  startCargo(s, s.consists[0]);
  tickCargo(s, finish ? order.duration : Math.max(0, order.duration - 8));
}

function previewNetwork() {
  return levelNetwork({ a: { x: 1490, y: 180 }, b: { x: 1640, y: 180 } }, [
    {
      id: 'saw',
      name: 'Sägewerk · Auftragsprobe',
      from: 'a',
      to: 'b',
      segments: straight({ x: 1490, y: 180 }, { x: 1640, y: 180 }),
    },
  ]);
}

function previewWagons() {
  const fleet = falkenriedFleet();
  const wagons = ['wagen-04', 'wagen-05', 'wagen-06'].map((id) => fleet[id]);
  for (const wagon of wagons) {
    wagon.load = 0;
    syncCargoVehicle(wagon, null);
  }
  return wagons;
}

function build() {
  const wagons = previewWagons();
  const network = previewNetwork();
  network.isolatedLoadingLevel = 'falkenried';
  const s = levelState(network, wagons, [
    parked(
      'auftragsprobe',
      wagons.map((v) => v.id),
      'saw',
      loadingZone(network, 'saw').high - 1,
      'Gemischte Wagenaufträge',
    ),
  ]);
  s.time = LOADING_START;
  s.orders = [];
  s.economy.transports = [];
  s.economy.demands = [];
  s.economy.planAt = s.time + 3600;
  prepare(s, wagons[1], true);
  prepare(s, wagons[0], false);
  s.paused = true;
  return s;
}

export const level: TestLevel = {
  id: 'wagenauftraege',
  title: {
    name: 'Wagenaufträge',
    kind: 'Shift · Zustellung · Übergabebereitschaft',
  },
  build,
};
