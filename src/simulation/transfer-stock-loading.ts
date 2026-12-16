import type {
  GameState,
  NeighbourWagonRequest,
  TransportOrder,
  Vehicle,
  WagonNeed,
} from '../shared/types';
import { cargoSpec, wagonClass } from './wagon-classes';
import { industry } from './industries';
import { EPSILON, stock } from './economy-state';
import {
  loadNeighbourOrder,
  MIN_WAGON_LOAD,
  wagonAmount,
} from './economy-wagons';
import { updateTransports } from './economy-transport';
import { neighbourWait } from './industries';
import { loadingTrack, moveWagonToTrack } from './neighbour-yard-work';
import { availableWagonsForNeed } from './transfer-wagon-need';

function sourceTransport(s: GameState, neighbourId: string, need: WagonNeed) {
  return s.economy.transports.find(
    (t) =>
      t.from === neighbourId &&
      t.to === need.destination &&
      t.commodity === need.commodity &&
      !t.cancelled &&
      t.amount - t.assigned >= MIN_WAGON_LOAD - EPSILON,
  );
}

export function loadStockWagon(
  s: GameState,
  t: TransportOrder,
  wagon: Vehicle,
) {
  const track = loadingTrack(t.from, t.commodity);
  const position = s.transfers.parkedWagons.find(
    (w) => w.vehicleId === wagon.id,
  );
  if (!position || position.move) return false;
  if (track && position.track !== track.id) {
    moveWagonToTrack(s, position, track.id);
    return false;
  }
  const amount = Math.min(wagonAmount(wagon, t), stock(s, t.from, t.commodity));
  if (amount < MIN_WAGON_LOAD - EPSILON) return false;
  loadNeighbourOrder(s, wagon, t, amount);
  return true;
}

export function movingStockForNeed(
  s: GameState,
  neighbourId: string,
  need: WagonNeed,
) {
  return s.transfers.parkedWagons.some(
    (w) =>
      w.neighbourId === neighbourId &&
      w.move &&
      wagonClass(s.vehicles[w.vehicleId].model)?.key === need.classKey &&
      s.vehicles[w.vehicleId].load <= EPSILON,
  );
}

export function prepareNeighbourStock(
  s: GameState,
  neighbourId: NeighbourWagonRequest['neighbourId'],
) {
  for (const t of s.economy.transports) {
    if (
      t.from !== neighbourId ||
      industry(t.to).external ||
      t.cancelled ||
      t.amount - t.assigned < MIN_WAGON_LOAD - EPSILON
    )
      continue;
    const candidate = s.transfers.parkedWagons.find(
      (w) =>
        w.neighbourId === neighbourId &&
        !w.move &&
        canLoadFull(s, t, s.vehicles[w.vehicleId]),
    );
    if (candidate && loadStockWagon(s, t, s.vehicles[candidate.vehicleId])) {
      updateTransports(s);
      return;
    }
  }
}

function canLoadFull(s: GameState, t: TransportOrder, wagon: Vehicle) {
  const capacity = Math.min(
    wagon.capacity,
    cargoSpec(wagon.model, t.commodity)?.amount ?? 0,
  );
  return (
    capacity > EPSILON &&
    wagon.load <= EPSILON &&
    !wagon.orderId &&
    wagonAmount(wagon, t) >= capacity - EPSILON &&
    stock(s, t.from, t.commodity) >= capacity - EPSILON
  );
}

export function loadRequestedStock(
  s: GameState,
  neighbourId: string,
  need: WagonNeed,
) {
  if (!need.loaded || neighbourWait(neighbourId, s.time)) return;
  const missing =
    need.count - availableWagonsForNeed(s, neighbourId, need).length;
  if (missing <= 0) return;
  const empties = availableWagonsForNeed(s, neighbourId, {
    ...need,
    count: missing,
    loaded: false,
    destination: null,
  });
  for (const id of empties) {
    const transport = sourceTransport(s, neighbourId, need);
    if (!transport) break;
    if (loadStockWagon(s, transport, s.vehicles[id])) updateTransports(s);
  }
}
