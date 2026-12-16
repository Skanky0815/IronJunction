import {
  loadingTrack,
  placeLoadedWagons,
  remainingYardLength,
} from './neighbour-yard-work';
import {
  loadRequestedStock,
  movingStockForNeed,
} from './transfer-stock-loading';
import { wagonsForNeed } from './transfer-wagon-need';
import type {
  FreightWagonSpec,
  GameState,
  TransferPickup,
  TransferTrip,
  TransportOrder,
  Vehicle,
} from '../shared/types';
import { dispatcherCall, radio, voiced } from './radio';
import { EPSILON, storeState, transfer } from './economy-state';
import { MIN_WAGON_LOAD, loadNeighbourOrder } from './economy-wagons';
import { updateTransports } from './economy-transport';
import { freightWagonClass, visitingWagon } from './freight-fleet';
import {
  planFreightWagons,
  type PlannedFreightWagon,
} from './freight-planning';
import { stationById } from './neighbour-stock';
import { offstageAt, portalById } from './portals';
import { MAX_VISITING_TRAIN_LENGTH } from './traffic';
import { initialWagonFacing } from './vehicle-orientation';

export const pickupWagonId = (pickup: number, slot: number) =>
  `abholung-${pickup}-wagen-${slot}`;

export function pickupWagon(
  spec: FreightWagonSpec,
  pickup: number,
  slot: number,
  seed: number,
): Vehicle {
  const id = pickupWagonId(pickup, slot);
  return {
    ...visitingWagon(spec, 1, slot, seed),
    id,
    number: `${freightWagonClass(spec).mark} ${60000 + pickup * 100 + slot}`,
    facing: initialWagonFacing(id, seed),
  };
}

export function pickupFleet(s: GameState) {
  const pickups = Array.isArray(s.transfers?.pickups)
    ? s.transfers.pickups
    : [];
  return Object.fromEntries(
    pickups.flatMap((p) =>
      (Array.isArray(p?.wagons) ? p.wagons : []).map((w) => {
        const v = pickupWagon(w, p.id, w.slot, s.seed);
        return [v.id, v];
      }),
    ),
  );
}

function plan(s: GameState, trip: TransferTrip, key: string) {
  const loco = s.vehicles[trip.locomotiveId];
  const room = offstageAt(portalById(s.network, trip.portalId)).head;
  const limit = Math.min(room, MAX_VISITING_TRAIN_LENGTH);
  const serves = (t: TransportOrder) =>
    t.from === trip.neighbourId || t.to === trip.neighbourId;
  const need = trip.draft?.need;
  if (!need) return planFreightWagons(s, key, loco.length, limit, serves);
  const missing = need.count - wagonsForNeed(s, trip, need).length;
  if (!need.loaded || missing <= 0) return [];
  return planFreightWagons(
    s,
    key,
    loco.length,
    limit,
    (t) =>
      t.from === trip.neighbourId &&
      t.to === need.destination &&
      t.commodity === need.commodity,
    { classKey: need.classKey, maxWagons: missing },
  );
}

function install(
  s: GameState,
  pickup: TransferPickup,
  plans: PlannedFreightWagon[],
) {
  return plans.map((p, i) => {
    const v = pickupWagon(p.spec, pickup.id, i + 1, s.seed);
    s.vehicles[v.id] = v;
    if (p.operation === 'unload') {
      const t = s.economy.transports.find((x) => x.id === p.transportId)!;
      loadNeighbourOrder(s, v, t, p.amount);
    }
    return v.id;
  });
}

function park(s: GameState, trip: TransferTrip, ids: string[]) {
  const name = stationById(s.network, trip.neighbourId)!.name;
  s.consists.push({
    id: `c${s.nextId++}`,
    vehicleIds: ids,
    ...offstageAt(portalById(s.network, trip.portalId)),
    target: null,
    speed: 0,
    acceleration: 0,
    stopReason: 'destination',
    movementMode: 'shunt',
    status: `Bereitgestellt · ${name}`,
  });
  const loco = s.consists.find((c) => c.id === trip.consistId)!;
  const call = dispatcherCall(s, trip.neighbourId, loco);
  radio(
    s,
    voiced(call, 'pickup-ready', {
      count: String(ids.length),
      neighbour: name,
    }),
    `${name} stellt ${ids.length} Übergabewagen für offene Transporte bereit.`,
    'success',
  );
}

export function providePickupWagons(s: GameState, trip: TransferTrip) {
  const need = trip.draft?.need;
  if (need) {
    loadRequestedStock(s, trip.neighbourId, need);
    if (movingStockForNeed(s, trip.neighbourId, need)) return 0;
  }
  const id = (s.transfers.pickups.at(-1)?.id ?? 0) + 1;
  const plans = plan(s, trip, `abholung-${id}`);
  const cargo = trip.draft?.need?.commodity;
  const track = cargo && loadingTrack(trip.neighbourId, cargo);
  if (track && !fitsLoadingTrack(s, trip, id, plans, track.id)) return 0;
  if (!plans.length) return 0;
  const pickup: TransferPickup = {
    id,
    tripId: trip.id,
    neighbourId: trip.neighbourId,
    wagons: plans.map((p, i) => ({ ...p.spec, slot: i + 1 })),
  };
  s.transfers.pickups.push(pickup);
  const ids = install(s, pickup, plans);
  if (track) placeLoadedWagons(s, trip, track.id, ids);
  park(s, trip, ids);
  updateTransports(s);
  return plans.length;
}

function fitsLoadingTrack(
  s: GameState,
  trip: TransferTrip,
  id: number,
  plans: PlannedFreightWagon[],
  track: string,
) {
  const length = plans.reduce(
    (sum, p, i) => sum + pickupWagon(p.spec, id, i + 1, s.seed).length,
    0,
  );
  return length <= remainingYardLength(s, trip, track);
}

export function tripWagons(s: GameState, trip: TransferTrip) {
  return s.transfers.pickups
    .filter((p) => p.tripId === trip.id)
    .flatMap((p) => p.wagons.map((w) => pickupWagonId(p.id, w.slot)))
    .filter((id) => s.vehicles[id]);
}

function release(s: GameState, id: string) {
  const v = s.vehicles[id];
  const o = s.orders.find((x) => x.vehicleId === id);
  const t = o && s.economy.transports.find((x) => x.id === o.transportId);
  if (o && t) {
    if (o.operation === 'unload' && v.load > EPSILON) {
      transfer(storeState(s, t.from, t.commodity)!, v.load);
      t.loaded -= v.load;
    }
    t.assigned -= o.amount;
  }
  s.orders = s.orders.filter((x) => x.vehicleId !== id);
  for (const c of s.consists)
    c.vehicleIds = c.vehicleIds.filter((x) => x !== id);
  s.transfers.parkedWagons = s.transfers.parkedWagons.filter(
    (w) => w.vehicleId !== id,
  );
  delete s.vehicles[id];
}

export function releasePickupWagons(
  s: GameState,
  trip: TransferTrip,
  taken: string[],
) {
  for (const id of tripWagons(s, trip)) if (!taken.includes(id)) release(s, id);
  for (const p of s.transfers.pickups)
    p.wagons = p.wagons.filter((w) => s.vehicles[pickupWagonId(p.id, w.slot)]);
  s.transfers.pickups = s.transfers.pickups.filter((p) => p.wagons.length);
  s.consists = s.consists.filter((c) => c.vehicleIds.length);
  updateTransports(s);
}

export function pickupDemand(s: GameState, neighbourId: string) {
  return s.economy.transports.some(
    (t) =>
      !t.cancelled &&
      (t.from === neighbourId || t.to === neighbourId) &&
      t.amount - t.assigned >= MIN_WAGON_LOAD - EPSILON,
  );
}
