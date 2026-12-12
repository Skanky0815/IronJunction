import type {
  GameState,
  IndustryId,
  TransferTrip,
  TransportOrder,
  Vehicle,
} from '../shared/types';
import { emit } from './engine-events';
import {
  EPSILON,
  available,
  freeCapacity,
  nextEconomyId,
  routeAllowed,
} from './economy-state';
import { loadNeighbourOrder } from './economy-wagons';
import { updateTransports } from './economy-transport';
import { neighbourWait, storeConfig } from './industries';
import { stationById, vehiclesAt } from './neighbour-stock';
import { COAL_PRICE } from './prices';
import { openTrip } from './transfer-depart';
import { cargoSpec } from './wagon-classes';

const COAL = 'Kohle';
const BW: IndustryId = 'bw';

export const sellsCoal = (neighbourId: string) =>
  storeConfig(neighbourId as IndustryId, COAL)?.role === 'output' &&
  routeAllowed(neighbourId as IndustryId, BW);

export function coalWagons(s: GameState, trip: TransferTrip) {
  if (trip.phase !== 'arrived' || !sellsCoal(trip.neighbourId)) return [];
  return vehiclesAt(s, trip.neighbourId).filter(
    (v) =>
      v.kind === 'wagon' &&
      v.load <= EPSILON &&
      !!cargoSpec(v.model, COAL) &&
      !s.orders.some((o) => o.vehicleId === v.id),
  );
}

export function coalLimit(s: GameState, trip: TransferTrip, v: Vehicle) {
  const spec = cargoSpec(v.model, COAL);
  if (!spec) return 0;
  return Math.floor(
    Math.min(
      spec.amount,
      v.capacity,
      available(s, trip.neighbourId as IndustryId, COAL),
      freeCapacity(s, BW, COAL),
      s.ledger.balance / COAL_PRICE.pit,
    ) + EPSILON,
  );
}

export function coalPurchaseReason(
  s: GameState,
  trip: TransferTrip | null,
  vehicleId: string,
  amount: number,
) {
  if (trip?.phase !== 'arrived')
    return 'Die Lok muss im Nachbarbahnhof angekommen sein.';
  if (!sellsCoal(trip.neighbourId))
    return 'Hier gibt es keine Kohle zu kaufen.';
  const wait = neighbourWait(trip.neighbourId, s.time);
  if (wait) return wait;
  const v = coalWagons(s, trip).find((x) => x.id === vehicleId);
  if (!v) return 'Nur leere, kohletaugliche Wagen an diesem Bahnhof beladen.';
  if (!Number.isInteger(amount) || amount < 1)
    return 'Menge in ganzen Tonnen angeben.';
  if (amount > coalLimit(s, trip, v))
    return `Höchstens ${coalLimit(s, trip, v)} t: Wagen, Vorrat, Bansen und Kasse begrenzen die Menge.`;
  return null;
}

function purchaseTransport(s: GameState, from: IndustryId, amount: number) {
  const demandId = nextEconomyId(s, 'B');
  s.economy.demands.push({
    id: demandId,
    industryId: BW,
    commodity: COAL,
    kind: 'receive',
    amount,
    createdAt: s.time,
    status: 'open',
    closedAt: null,
  });
  const t: TransportOrder = {
    id: nextEconomyId(s, 'T'),
    demandId,
    from,
    to: BW,
    commodity: COAL,
    amount,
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

export function buyNeighbourCoal(
  s: GameState,
  locomotiveId: string,
  vehicleId: string,
  amount: number,
) {
  const trip = openTrip(s, locomotiveId);
  const reason = coalPurchaseReason(s, trip, vehicleId, amount);
  if (reason) throw Error(reason);
  const from = trip!.neighbourId as IndustryId;
  const t = purchaseTransport(s, from, amount);
  loadNeighbourOrder(s, s.vehicles[vehicleId], t, amount);
  updateTransports(s);
  const name = stationById(s.network, from)!.name;
  emit(
    s,
    `${amount} t Kohle in ${s.vehicles[vehicleId].number} geladen (${name}, ${amount * COAL_PRICE.pit} M).`,
    'success',
  );
}
