import type {
  GameState,
  TransportOrder,
  Vehicle,
  WagonNeed,
} from '../shared/types';
import { EPSILON, stock } from './economy-state';
import {
  loadNeighbourOrder,
  MIN_WAGON_LOAD,
  wagonAmount,
} from './economy-wagons';
import { updateTransports } from './economy-transport';
import { neighbourWait } from './industries';
import { loadingTrack, remainingYardLength } from './neighbour-yard-work';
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

function loadStockWagon(s: GameState, t: TransportOrder, wagon: Vehicle) {
  const track = loadingTrack(t.from, t.commodity);
  const position = s.transfers.parkedWagons.find(
    (w) => w.vehicleId === wagon.id,
  );
  if (
    !position ||
    (track &&
      position.track !== track.id &&
      wagon.length > remainingYardLength(s, position, track.id))
  )
    return false;
  const amount = Math.min(wagonAmount(wagon, t), stock(s, t.from, t.commodity));
  if (amount < MIN_WAGON_LOAD - EPSILON) return false;
  loadNeighbourOrder(s, wagon, t, amount);
  if (track) position.track = track.id;
  return true;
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
