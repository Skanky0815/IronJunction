import { purchaseBunkers, purchaseTarget } from './coal-bunkers';
import { addDemand } from './economy-demand';
import type {
  GameState,
  IndustryId,
  TransferTrip,
  Vehicle,
} from '../shared/types';
import { emit } from './engine-events';
import { EPSILON, available, freeCapacity } from './economy-state';
import { loadNeighbourOrder } from './economy-wagons';
import { createTransport, updateTransports } from './economy-transport';
import { neighbourWait } from './industries';
import { stationById, vehiclesAt } from './neighbour-stock';
import { COAL_PRICE } from './prices';
import { openTrip } from './transfer-depart';
import { takePurchases, withPurchases } from './purchase-pickup';
import { cargoSpec } from './wagon-classes';

const COAL = 'Kohle';
export { coalSources } from './coal-bunkers';
export function coalWagons(s: GameState, trip: TransferTrip) {
  if (trip.phase !== 'arrived' || !purchaseBunkers(s, trip.neighbourId).length)
    return [];
  return vehiclesAt(s, trip.neighbourId).filter(
    (v) =>
      v.kind === 'wagon' &&
      v.load <= EPSILON &&
      !!cargoSpec(v.model, COAL) &&
      !s.orders.some((o) => o.vehicleId === v.id),
  );
}

export function coalLimit(
  s: GameState,
  trip: TransferTrip,
  v: Vehicle,
  target?: IndustryId,
) {
  const bunker = purchaseTarget(s, trip.neighbourId, target);
  if (!bunker) return 0;
  const spec = cargoSpec(v.model, COAL);
  if (!spec) return 0;
  return Math.floor(
    Math.min(
      spec.amount,
      v.capacity,
      available(s, trip.neighbourId as IndustryId, COAL),
      freeCapacity(s, bunker.id, COAL),
      s.ledger.balance / COAL_PRICE.pit,
    ) + EPSILON,
  );
}

export function coalPurchaseReason(
  s: GameState,
  trip: TransferTrip | null,
  vehicleId: string,
  amount: number,
  target?: IndustryId,
) {
  if (trip?.phase !== 'arrived')
    return 'Die Lok muss im Nachbarbahnhof angekommen sein.';
  if (!purchaseBunkers(s, trip.neighbourId).length)
    return 'Hier gibt es keine Kohle zu kaufen.';
  if (!purchaseTarget(s, trip.neighbourId, target))
    return 'Erreichbaren Kohlebansen auswählen.';
  const wait = neighbourWait(trip.neighbourId, s.time, s);
  if (wait) return wait;
  const v = coalWagons(s, trip).find((x) => x.id === vehicleId);
  if (!v) return 'Nur leere, kohletaugliche Wagen an diesem Bahnhof beladen.';
  if (!Number.isInteger(amount) || amount < 1)
    return 'Menge in ganzen Tonnen angeben.';
  const limit = coalLimit(s, trip, v, target);
  if (amount > limit)
    return `Höchstens ${limit} t: Wagen, Vorrat, Bansen und Kasse begrenzen die Menge.`;
  return null;
}

export function buyNeighbourCoal(
  s: GameState,
  locomotiveId: string,
  vehicleId: string,
  amount: number,
  target?: IndustryId,
) {
  const trip = openTrip(s, locomotiveId);
  const view = trip ? withPurchases(s, trip.neighbourId, [vehicleId]) : s;
  const reason = coalPurchaseReason(view, trip, vehicleId, amount, target);
  if (reason) throw Error(reason);
  takePurchases(s, trip!.neighbourId, [vehicleId]);
  const from = trip!.neighbourId as IndustryId;
  const bunker = purchaseTarget(s, from, target)!;
  const demand = addDemand(s, bunker.id, COAL, 'receive', amount);
  const t = createTransport(s, demand, from, amount);
  loadNeighbourOrder(s, s.vehicles[vehicleId], t, amount);
  updateTransports(s);
  const name = stationById(s.network, from)!.name;
  emit(
    s,
    `${amount} t Kohle in ${s.vehicles[vehicleId].number} geladen für ${bunker.name} (${name}, ${amount * COAL_PRICE.pit} M).`,
    'success',
  );
}
