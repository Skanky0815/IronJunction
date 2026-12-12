import { LOADING_START } from '../loading-world';
import { wagonClasses } from '../../simulation/wagon-classes';
import { wagonVehicle } from '../../simulation/wagon-vehicles';
import { loadingZone } from '../../simulation/loading-zones';
import { createWorld } from '../../simulation/world';
import { nextEconomyId } from '../../simulation/economy-state';
import {
  loadNeighbourOrder,
  syncCargoVehicle,
} from '../../simulation/economy-wagons';
import { updateTransports } from '../../simulation/economy-transport';
import { startCargo, tickCargo } from '../../simulation/cargo';
import type { GameState, TransportOrder, Vehicle } from '../../shared/types';
import { levelNetwork, levelState, parked, straight } from '../kit';
import type { TestLevel } from '../kit';

function post(index: number) {
  const v = wagonVehicle(
    wagonClasses.find((c) => c.key === 'pwpost')!,
    {
      id: `rampe-pwpost-${index + 1}`,
      number: `PwPost · ${index + 1}`,
      owner: 'Testebene',
    },
  );
  v.facing = index === 0 ? 1 : -1;
  return { ...v, kind: 'wagon' as const };
}

function parcels(s: GameState): TransportOrder {
  const demandId = nextEconomyId(s, 'D');
  s.economy.demands.push({
    id: demandId,
    industryId: 'goodsShed',
    commodity: 'Post',
    kind: 'receive',
    amount: 3,
    createdAt: s.time,
    status: 'open',
    closedAt: null,
  });
  const t: TransportOrder = {
    id: nextEconomyId(s, 'T'),
    demandId,
    from: 'lindenau',
    to: 'goodsShed',
    commodity: 'Post',
    amount: 3,
    assigned: 0,
    loaded: 0,
    delivered: 0,
    createdAt: s.time,
    cancelled: false,
    status: 'inTransit',
    closedAt: null,
  };
  s.economy.transports.push(t);
  return t;
}

function unload(s: GameState, v: Vehicle) {
  syncCargoVehicle(v, loadNeighbourOrder(s, v, parcels(s), 3));
  startCargo(
    s,
    s.consists.find((x) => x.id === v.id)!,
  );
}

export function pwpostRampState() {
  const network = levelNetwork(
    { a: { x: 1490, y: 180 }, b: { x: 1640, y: 180 } },
    [
      {
        id: 'goodsShed',
        name: 'Güterschuppen · Rampe',
        from: 'a',
        to: 'b',
        segments: straight({ x: 1490, y: 180 }, { x: 1640, y: 180 }),
      },
    ],
  );
  const vehicles = [post(0), post(1)];
  const high = loadingZone(network, 'goodsShed').high;
  const consists = vehicles.map((v, i) =>
    parked(v.id, [v.id], 'goodsShed', high - 0.3 - i * 12.3, 'Rampe'),
  );
  const s = levelState(network, vehicles, consists);
  s.time = LOADING_START;
  s.economy = createWorld().economy;
  s.orders = [];
  for (const v of vehicles) unload(s, v);
  tickCargo(s, 6);
  updateTransports(s);
  return s;
}

export const level: TestLevel = {
  id: 'e2e-pwpost-rampe',
  title: {
    name: 'Testebene',
    kind: 'PwPost entlädt an der Rampe · beide Orientierungen',
  },
  build: pwpostRampState,
};
