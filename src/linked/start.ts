import {
  selectPair,
  type Shipment,
  type Side,
} from '../levels/network/linked-pair';
import type { Formation } from '../levels/stock';
import type { GameState } from '../shared/types';
import { prepareLinkedFleet } from '../simulation/linked-fleet';
import { startStation, stationDefinition } from '../simulation/district';
import { initializeLevel } from '../simulation/world';
import type { IndustryConfig } from '../simulation/industry-config';
import { addDemand } from '../simulation/economy-demand';
import { cancelTransport } from '../simulation/economy';
import { createTransport } from '../simulation/economy-transport';
import {
  createWagonOrder,
  syncCargoVehicle,
} from '../simulation/economy-wagons';
import { startConsist, stockVehicle } from '../simulation/station-stock';
import { consistsAt } from '../simulation/neighbour-stock';
import { linkedStation, type LinkedStation } from './station';

function removeVirtualStock(s: GameState, partner: string) {
  const virtual = consistsAt(s, partner);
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

type Sites = Partial<Record<Side['id'], IndustryConfig[]>>;
function side(
  own: Side,
  partner: Side['id'],
  fixed = true,
  sites?: Sites,
): LinkedStation {
  const regionalSites = sites?.[own.id];
  const linked = { partner, numberOffset: own.numberOffset, traded: {} };
  const state = regionalSites
    ? initializeLevel(
        { ...stationDefinition(own.id), sites: regionalSites },
        fixed,
        { ...linked, regionalSites },
      )
    : startStation(own.id, fixed);
  state.linked ??= linked;
  prepareLinkedFleet(state, partner);
  removeVirtualStock(state, partner);
  if (own.extra) addStock(state, own.extra);
  if (own.shipment) orderShipment(state, partner, own.shipment);
  state.paused = false;
  return linkedStation(own.id, partner, state);
}

export function startLinkedStation(id: string, neighbour?: string) {
  const pair = selectPair(id, neighbour);
  const own = pair.find((s) => s.id === id);
  const partner = pair.find((s) => s.id !== id)!;
  if (!own) throw Error('Dieser Bahnhof ist nicht für gemeinsame Partien.');
  return side(own, partner.id);
}

export function startLinkedStations(
  [a, b] = selectPair(),
  fixed = true,
  sites?: Sites,
) {
  return [side(a, b.id, fixed, sites), side(b, a.id, fixed, sites)] as const;
}
