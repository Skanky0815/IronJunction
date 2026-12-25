import type { StationKey } from '../shared/district';
import type { Formation } from '../levels/stock';
import type { Commodity, GameState } from '../shared/types';
import { startStation } from '../simulation/district';
import { addDemand } from '../simulation/economy-demand';
import { cancelTransport } from '../simulation/economy';
import { createTransport } from '../simulation/economy-transport';
import {
  createWagonOrder,
  syncCargoVehicle,
} from '../simulation/economy-wagons';
import { startConsist, stockVehicle } from '../simulation/station-stock';
import { stationById } from '../simulation/neighbour-stock';
import { linkedStation, type LinkedStation } from './station';

type Shipment = {
  from: string;
  commodity: Commodity;
  amount: number;
  wagon: string;
};
type Side = {
  id: StationKey;
  numberOffset: number;
  shipment: Shipment;
  extra?: Formation;
};

const TIMBER_WAGON: Formation = {
  id: 'rungenwagen',
  position: { edge: 'saw', fromEnd: 75, status: 'Am Sägewerk' },
  units: [{ id: 'rungenwagen', wagon: 'smlru', number: 'Sml (Ru) 41207' }],
};

export const FALKENRIED_WESTHAFEN: [Side, Side] = [
  {
    id: 'falkenried',
    numberOffset: 0,
    shipment: {
      from: 'saw',
      commodity: 'Schnittholz',
      amount: 8,
      wagon: 'rungenwagen',
    },
    extra: TIMBER_WAGON,
  },
  {
    id: 'westhafen',
    numberOffset: 500,
    shipment: {
      from: 'k1',
      commodity: 'Seefisch',
      amount: 15,
      wagon: 'hafen-nm',
    },
  },
];

function removeVirtualStock(s: GameState, partner: string) {
  const portals = stationById(s.network, partner)?.portalIds ?? [];
  const virtual = s.consists.filter(
    (c) => c.offstage && portals.includes(c.offstage),
  );
  for (const id of virtual.flatMap((c) => c.vehicleIds)) delete s.vehicles[id];
  s.consists = s.consists.filter((c) => !virtual.includes(c));
  s.transfers.parkedWagons = s.transfers.parkedWagons.filter(
    (w) => w.neighbourId !== partner,
  );
}

function orderShipment(s: GameState, partner: string, shipment: Shipment) {
  const { from, commodity, amount, wagon } = shipment;
  for (const t of [...s.economy.transports])
    if (t.from === from && t.commodity === commodity && !t.cancelled)
      cancelTransport(s, t.id);
  const demand = addDemand(s, from, commodity, 'dispatch', amount);
  const transport = createTransport(s, demand, partner, amount);
  const vehicle = s.vehicles[wagon];
  const order = createWagonOrder(s, vehicle, transport, amount);
  syncCargoVehicle(vehicle, order, s);
}

function addStock(s: GameState, train: Formation) {
  for (const unit of train.units) s.vehicles[unit.id] = stockVehicle(unit);
  s.consists.push(startConsist(s.network, train, false));
}

function side(own: Side, partner: string): LinkedStation {
  const state = startStation(own.id, false);
  state.linked = { partner, numberOffset: own.numberOffset, traded: {} };
  removeVirtualStock(state, partner);
  if (own.extra) addStock(state, own.extra);
  orderShipment(state, partner, own.shipment);
  state.paused = false;
  return linkedStation(own.id, partner, state);
}

export function startLinkedStation(id: string) {
  const own = FALKENRIED_WESTHAFEN.find((s) => s.id === id);
  const partner = FALKENRIED_WESTHAFEN.find((s) => s.id !== id)!;
  if (!own) throw Error('Dieser Bahnhof ist nicht für gemeinsame Partien.');
  return side(own, partner.id);
}

export function startLinkedStations([a, b] = FALKENRIED_WESTHAFEN) {
  return [side(a, b.id), side(b, a.id)] as const;
}
