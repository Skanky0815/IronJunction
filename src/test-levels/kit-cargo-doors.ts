import { LOADING_START } from './loading-world';
import { createWorld } from '../simulation/world';
import { wagonClasses } from '../simulation/wagon-classes';
import { loadingZone } from '../simulation/loading-zones';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import {
  createWagonOrder,
  loadNeighbourOrder,
  syncCargoVehicle,
} from '../simulation/economy-wagons';
import { nextEconomyId } from '../simulation/economy-state';
import { updateTransports } from '../simulation/economy-transport';
import { startCargo, tickCargo } from '../simulation/cargo';
import { levelNetwork, levelState, parked, straight } from './kit';
import type { GameState, TransportOrder, Vehicle } from '../shared/types';

function wagon(index: number) {
  const key = index < 4 ? 'g' : 'omk';
  const v = wagonVehicle(
    wagonClasses.find((c) => c.key === key)!,
    {
      id: `ladeprobe-${index + 1}`,
      number: `${key === 'g' ? 'G10' : 'Omk'} · ${index + 1}`,
      owner: 'Testebene',
    },
    { brakeCab: index % 4 >= 2, livery: 'standard', weathering: 0 },
  );
  v.facing = index % 2 === 0 ? 1 : -1;
  return v;
}

function addDemand(
  s: GameState,
  demandId: string,
  commodity: TransportOrder['commodity'],
  outgoing: boolean,
) {
  s.economy.demands.push({
    id: demandId,
    industryId: 'saw',
    commodity,
    kind: outgoing ? 'dispatch' : 'receive',
    amount: 6,
    createdAt: s.time,
    status: 'open',
    closedAt: null,
  });
}

function transport(s: GameState, index: number): TransportOrder {
  const outgoing = index < 4 && index % 2 === 0;
  const commodity = index < 4 ? 'Stückgut' : 'Rundholz';
  const demandId = nextEconomyId(s, 'D');
  addDemand(s, demandId, commodity, outgoing);
  const t: TransportOrder = {
    id: nextEconomyId(s, 'T'),
    demandId,
    from: outgoing ? 'saw' : 'lindenau',
    to: outgoing ? 'westhafen' : 'saw',
    commodity,
    amount: 6,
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

function start(s: GameState, v: Vehicle, index: number) {
  const t = transport(s, index);
  const o =
    t.from === 'lindenau'
      ? loadNeighbourOrder(s, v, t, 6)
      : createWagonOrder(s, v, t, 6);
  syncCargoVehicle(v, o, s);
  startCargo(
    s,
    s.consists.find((x) => x.id === v.id)!,
  );
}

function track(id: string, name: string, from: string, to: string, y: number) {
  return {
    id,
    name,
    from,
    to,
    segments: straight({ x: 1490, y }, { x: 1640, y }),
  };
}

function doorNetwork() {
  return levelNetwork(
    {
      a: { x: 1490, y: 180 },
      b: { x: 1640, y: 180 },
      c: { x: 1490, y: 200 },
      d: { x: 1640, y: 200 },
    },
    [
      track('saw', 'Sägewerk · Ladeprobe Stückgut', 'a', 'b', 180),
      track('sawLogs', 'Sägewerk · Ladeprobe Rundholz', 'c', 'd', 200),
    ],
  );
}

function before(vehicles: { length: number }[], index: number) {
  return vehicles.slice(0, index).reduce((sum, v) => sum + v.length + 0.3, 0);
}

export function cargoDoorState() {
  const vehicles = Array.from({ length: 8 }, (_, i) => wagon(i));
  const source = createWorld();
  const network = doorNetwork();
  network.isolatedLoadingLevel = 'falkenried';
  const sawHigh = loadingZone(network, 'saw').high;
  const consists = vehicles.map((v, i) =>
    parked(
      v.id,
      [v.id],
      i < 4 ? 'saw' : 'sawLogs',
      i < 4 ? sawHigh - 0.2 - before(vehicles, i) : 40 + (i % 4) * 14,
      'Ladeprobe',
    ),
  );
  const s = levelState(network, vehicles, consists);
  s.time = LOADING_START;
  s.economy = source.economy;
  s.orders = [];
  for (const [i, v] of vehicles.entries()) start(s, v, i);
  tickCargo(s, 6);
  updateTransports(s);
  return s;
}
