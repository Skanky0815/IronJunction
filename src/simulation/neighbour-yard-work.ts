import type {
  CargoOrder,
  Commodity,
  GameState,
  NeighbourWagonPlacement,
  TransferTrip,
} from '../shared/types';
import {
  deliverToNeighbour,
  deliveryWait,
  syncCargoVehicle,
} from './economy-wagons';
import { updateTransports } from './economy-transport';
import { yardRouteFree } from './neighbour-yard-routes';
import { freightYardTrack, usesReceivingTrack } from './neighbour-yard';
import { neighbourYard } from './neighbour-yard-layout';
import { COUPLER_GAP, consistLength } from './track';

export function loadingTrack(neighbourId: string, cargo: Commodity) {
  return neighbourYard(neighbourId).find((g) => g.cargo?.includes(cargo));
}

export function remainingYardLength(
  s: GameState,
  trip: Pick<TransferTrip, 'neighbourId'>,
  trackId: string,
) {
  const track = neighbourYard(trip.neighbourId).find((g) => g.id === trackId);
  if (!track) return 0;
  const occupied = parkedLength(s, trip.neighbourId, trackId);
  const reserved = s.transfers.trips
    .filter(
      (t) =>
        t !== trip &&
        t.neighbourId === trip.neighbourId &&
        t.tracks?.setOut === trackId &&
        (t.phase === 'ordered' || t.phase === 'departed'),
    )
    .flatMap(
      (t) => t.note?.filter((w) => w.setOut).map((w) => w.vehicleId) ?? [],
    );
  return (
    track.length -
    occupied -
    (reserved.length ? consistLength(s, { vehicleIds: reserved }) : 0) -
    receivingLength(s, trip, trackId)
  );
}

function parkedLength(s: GameState, neighbourId: string, track: string) {
  return s.transfers.parkedWagons
    .filter(
      (w) =>
        w.neighbourId === neighbourId &&
        (w.track === track || w.move?.to === track),
    )
    .reduce(
      (length, w) => length + s.vehicles[w.vehicleId].length + COUPLER_GAP,
      0,
    );
}

function receivingLength(
  s: GameState,
  trip: Pick<TransferTrip, 'neighbourId'>,
  track: string,
) {
  if (freightYardTrack(s, trip.neighbourId) === track) return Infinity;
  return s.transfers.trips.some(
    (t) =>
      t !== trip &&
      t.neighbourId === trip.neighbourId &&
      t.tracks?.receiving === track &&
      usesReceivingTrack(s, t),
  )
    ? Infinity
    : 0;
}

export const YARD_MOVE_TIME = 60;

export function moveWagonToTrack(
  s: GameState,
  wagon: NeighbourWagonPlacement,
  to: string,
) {
  if (
    wagon.move ||
    wagon.track === to ||
    !yardRouteFree(s, wagon.neighbourId, wagon.track, to) ||
    remainingYardLength(s, wagon, to) < s.vehicles[wagon.vehicleId].length
  )
    return false;
  wagon.move = { to, readyAt: s.time + YARD_MOVE_TIME };
  return true;
}

function finishYardMoves(s: GameState) {
  for (const wagon of s.transfers.parkedWagons) {
    if (!wagon.move || wagon.move.readyAt > s.time) continue;
    wagon.track = wagon.move.to;
    delete wagon.move;
  }
}

function finishParkedDelivery(s: GameState, order: CargoOrder) {
  deliverToNeighbour(s, order);
  s.orders = s.orders.filter((candidate) => candidate !== order);
  syncCargoVehicle(s.vehicles[order.vehicleId], null);
}

export function tickNeighbourDelivery(s: GameState) {
  finishYardMoves(s);
  let delivered = false;
  for (const wagon of s.transfers.parkedWagons) {
    const order = s.orders.find(
      (o) =>
        o.vehicleId === wagon.vehicleId &&
        o.phase === 'ready' &&
        o.operation === 'load',
    );
    if (
      !order ||
      (order.to !== wagon.neighbourId &&
        !(wagon.neighbourId === 'lindenau' && order.to === 'westhafen'))
    )
      continue;
    if (deliveryWait(s, wagon.neighbourId, [order])) continue;
    const track = loadingTrack(wagon.neighbourId, order.commodity);
    if (wagon.move) continue;
    if (track && wagon.track !== track.id) {
      moveWagonToTrack(s, wagon, track.id);
      continue;
    }
    finishParkedDelivery(s, order);
    delivered = true;
  }
  if (delivered) updateTransports(s);
}

export function placeLoadedWagons(
  s: GameState,
  trip: TransferTrip,
  track: string,
  ids: string[],
) {
  for (const vehicleId of ids)
    s.transfers.parkedWagons.push({
      neighbourId: trip.neighbourId,
      track,
      vehicleId,
    });
}
