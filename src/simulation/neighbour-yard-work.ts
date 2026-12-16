import type {
  CargoOrder,
  Commodity,
  GameState,
  TransferTrip,
} from '../shared/types';
import {
  deliverToNeighbour,
  deliveryWait,
  syncCargoVehicle,
} from './economy-wagons';
import { updateTransports } from './economy-transport';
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
  const occupied = s.transfers.parkedWagons
    .filter((w) => w.neighbourId === trip.neighbourId && w.track === trackId)
    .reduce((n, w) => n + s.vehicles[w.vehicleId].length + COUPLER_GAP, 0);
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
    (reserved.length ? consistLength(s, { vehicleIds: reserved }) : 0)
  );
}

function finishParkedDelivery(s: GameState, order: CargoOrder) {
  deliverToNeighbour(s, order);
  s.orders = s.orders.filter((candidate) => candidate !== order);
  syncCargoVehicle(s.vehicles[order.vehicleId], null);
}

export function tickNeighbourDelivery(s: GameState) {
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
    if (
      track &&
      wagon.track !== track.id &&
      s.vehicles[wagon.vehicleId].length >
        remainingYardLength(s, wagon, track.id)
    )
      continue;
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
