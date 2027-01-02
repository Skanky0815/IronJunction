import type {
  GameState,
  NeighbourWagonRequest,
  TransportOrder,
  Vehicle,
  WagonNeed,
} from '../shared/types';
import { bulkGoods } from './bulk-goods';
import { cargoSpec } from './wagon-classes';
import { industry } from './industries';
import { EPSILON, stock } from './economy-state';
import { loadNeighbourOrder, wagonAmount } from './economy-wagons';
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
      t.amount - t.assigned > EPSILON,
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
  if (
    !position ||
    position.move ||
    position.neighbourId !== t.from ||
    wagon.load > EPSILON ||
    wagon.orderId ||
    s.region?.loads?.some((x) => x.vehicleId === wagon.id)
  )
    return false;
  if (track && position.track !== track.id) {
    moveWagonToTrack(s, position, track.id);
    return false;
  }
  const amount = Math.min(wagonAmount(wagon, t), stock(s, t.from, t.commodity));
  if (amount <= EPSILON) return false;
  loadNeighbourOrder(s, wagon, t, amount);
  return true;
}

export function prepareNeighbourStock(
  s: GameState,
  neighbourId: NeighbourWagonRequest['neighbourId'],
) {
  const held = heldEmpties(s, neighbourId);
  for (const t of s.economy.transports) {
    if (
      t.from !== neighbourId ||
      industry(t.to, s).external ||
      t.cancelled ||
      t.amount - t.assigned <= EPSILON
    )
      continue;
    const candidate = s.transfers.parkedWagons.find(
      (w) =>
        w.neighbourId === neighbourId &&
        !w.move &&
        !s.region?.loads?.some((x) => x.vehicleId === w.vehicleId) &&
        !s.linked?.freightRun?.relay?.wagons.includes(w.vehicleId) &&
        !held.has(w.vehicleId) &&
        canPrepare(s, t, s.vehicles[w.vehicleId]),
    );
    if (candidate && loadStockWagon(s, t, s.vehicles[candidate.vehicleId])) {
      updateTransports(s);
      return;
    }
  }
}

export function heldEmpties(s: GameState, neighbourId: string) {
  return new Set(
    s.transfers.wagonRequests
      .filter((r) => r.neighbourId === neighbourId && !r.need.loaded)
      .flatMap((r) => availableWagonsForNeed(s, neighbourId, r.need)),
  );
}

function canPrepare(s: GameState, t: TransportOrder, wagon: Vehicle) {
  const capacity = Math.min(
    wagon.capacity,
    cargoSpec(wagon.model, t.commodity)?.amount ?? 0,
  );
  const amount = bulkGoods(t.commodity) ? capacity : wagonAmount(wagon, t);
  return (
    amount > EPSILON &&
    wagon.load <= EPSILON &&
    !wagon.orderId &&
    wagonAmount(wagon, t) >= amount - EPSILON &&
    stock(s, t.from, t.commodity) >= amount - EPSILON
  );
}

export function loadRequestedStock(
  s: GameState,
  neighbourId: string,
  need: WagonNeed,
) {
  if (!need.loaded || neighbourWait(neighbourId, s.time, s)) return 0;
  const missing =
    need.count - availableWagonsForNeed(s, neighbourId, need).length;
  if (missing <= 0) return 0;
  const empties = availableWagonsForNeed(s, neighbourId, {
    ...need,
    count: missing,
    loaded: false,
    destination: null,
  });
  let loaded = 0;
  for (const id of empties) {
    const transport = sourceTransport(s, neighbourId, need);
    if (!transport) break;
    if (loadStockWagon(s, transport, s.vehicles[id])) loaded++;
  }
  if (loaded) updateTransports(s);
  return loaded;
}
