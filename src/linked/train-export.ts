import type { LinkedCargo, LinkedTrain } from '../shared/linked-types';
import type { Consist, GameState, TransferTrip } from '../shared/types';
import { NEIGHBOURS } from '../levels/network/rail-network';
import { emit } from '../simulation/engine';
import { cancelReservation } from '../simulation/signalling';
import { updateTransports } from '../simulation/economy-transport';
import { EPSILON } from '../simulation/economy-state';
import { inboundRun } from '../simulation/line-run';
import { recordDeparture } from '../simulation/timetable';
import { trainLabel } from '../simulation/train-numbers';
import { settleTransferFormation } from '../simulation/transfer-formation-departure';
import { lineOfPortal } from '../simulation/virtual-line-dispatch';
import { globalId, localId } from './vehicle-ids';
import { trade } from './trade';

function cargoOf(s: GameState, id: string, station: string): LinkedCargo[] {
  const order = s.orders.find((o) => o.vehicleId === id);
  const { load } = s.vehicles[id];
  return order && load > EPSILON
    ? [
        {
          vehicleId: globalId(id, station),
          commodity: order.commodity,
          amount: load,
        },
      ]
    : [];
}

export function exportTrain(
  s: GameState,
  trip: TransferTrip,
  station: string,
): LinkedTrain {
  const c = s.consists.find((x) => x.id === trip.consistId)!;
  return {
    train: { ...trip.train },
    vehicles: c.vehicleIds.map((id) => ({
      ...structuredClone(s.vehicles[id]),
      id: globalId(id, station),
      orderId: null,
      destination: null,
    })),
    cargo: c.vehicleIds.flatMap((id) => cargoOf(s, id, station)),
    seconds: inboundRun(s, c, trip.portalId, trip.formation.brakemen).seconds,
  };
}

export function sameTrain(a: LinkedTrain, b: LinkedTrain) {
  const key = (t: LinkedTrain) =>
    JSON.stringify([t.train, t.vehicles.map((v) => v.id), t.cargo]);
  return key(a) === key(b);
}

export function revokeAcceptance(s: GameState, trip: TransferTrip) {
  const line = lineOfPortal(s, trip.portalId);
  line.accepted = line.accepted.filter((id) => id !== trip.consistId);
}

function dropOrder(s: GameState, vehicleId: string) {
  const order = s.orders.find((o) => o.vehicleId === vehicleId);
  if (!order) return;
  const { load } = s.vehicles[vehicleId];
  const transport = s.economy.transports.find(
    (t) => t.id === order.transportId,
  );
  if (transport) transport.delivered += load;
  trade(s, order.commodity, -load);
  s.orders = s.orders.filter((o) => o !== order);
}

function dropConsist(s: GameState, c: Consist) {
  cancelReservation(s, c);
  s.consists = s.consists.filter((x) => x !== c);
  for (const id of c.vehicleIds) {
    dropOrder(s, id);
    delete s.vehicles[id];
    delete s.transfers.wagonDestinations[id];
  }
  s.shunting = s.shunting.filter((o) => !c.vehicleIds.includes(o.locomotiveId));
}

function releaseLine(s: GameState, trip: TransferTrip) {
  const line = lineOfPortal(s, trip.portalId);
  revokeAcceptance(s, trip);
  delete line.block;
  line.direction = 'neutral';
}

export function removeTrain(
  s: GameState,
  train: LinkedTrain,
  station: string,
  to: string,
) {
  const ids = train.vehicles.map((v) => localId(v.id, station));
  const c = s.consists.find((x) => x.vehicleIds.includes(ids[0]));
  if (!c || c.vehicleIds.join() !== ids.join())
    throw Error('Abgefahrener Zug fehlt im Bahnhof.');
  const trip = s.transfers.trips.find((t) => t.consistId === c.id);
  if (trip) {
    settleTransferFormation(s, trip, c);
    recordDeparture(s, 'freight', c);
    releaseLine(s, trip);
    s.transfers.trips = s.transfers.trips.filter((t) => t !== trip);
  }
  dropConsist(s, c);
  updateTransports(s);
  emit(
    s,
    `${trainLabel(train.train)} ist nach ${NEIGHBOURS[to].name} abgefahren.`,
    'success',
  );
}
