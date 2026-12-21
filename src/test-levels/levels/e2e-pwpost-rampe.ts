import { LOADING_START } from '../loading-world';
import { wagonClasses } from '../../simulation/wagon-classes';
import { loadKind, wagonVehicle } from '../../simulation/wagon-vehicles';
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

function post(key: string, index: number) {
  const spec = wagonClasses.find((c) => c.key === key)!;
  const v = wagonVehicle(spec, {
    id: `rampe-${key}-${index + 1}`,
    number: `${spec.mark} · ${index + 1}`,
    owner: 'Testebene',
  });
  v.facing = index === 0 ? 1 : -1;
  return { ...v, kind: loadKind(spec) };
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
  syncCargoVehicle(v, loadNeighbourOrder(s, v, parcels(s), 3), s);
  startCargo(
    s,
    s.consists.find((x) => x.id === v.id)!,
  );
}

function rampNetwork() {
  return levelNetwork({ a: { x: 1490, y: 180 }, b: { x: 1640, y: 180 } }, [
    {
      id: 'goodsShed',
      name: 'Güterschuppen · Rampe',
      from: 'a',
      to: 'b',
      segments: straight({ x: 1490, y: 180 }, { x: 1640, y: 180 }),
    },
  ]);
}

function ramp(keys: [string, string]) {
  const network = rampNetwork();
  const vehicles = keys.map(post);
  network.isolatedLoadingLevel = 'falkenried';
  const high = loadingZone(network, 'goodsShed').high;
  const consists = vehicles.map((v, i) =>
    parked(
      v.id,
      [v.id],
      'goodsShed',
      high - 0.3 - i * (vehicles[0].length + 0.45),
      'Rampe',
    ),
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

export const pwpostRampState = () => ramp(['pwpost', 'pwpost']);
export const postalRampState = () => ramp(['post', 'post4u']);

export const levels = (): TestLevel[] => [
  {
    id: 'e2e-post-rampe',
    title: { name: 'Testebene', kind: 'Post und Post4ü entladen an der Rampe' },
    build: postalRampState,
  },
];

export const level: TestLevel = {
  id: 'e2e-pwpost-rampe',
  title: {
    name: 'Testebene',
    kind: 'PwPost entlädt an der Rampe · beide Orientierungen',
  },
  build: pwpostRampState,
};
