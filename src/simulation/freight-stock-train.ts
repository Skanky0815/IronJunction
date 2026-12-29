import type { FreightWagonSpec, GameState, Vehicle } from '../shared/types';
import type { FreightOrigin } from './freight-direction';
import { freightBaggage } from './freight-fleet';
import { manBrakes } from './brake-manning';
import { freightBrakeRule } from './freight-brakes';
import { freightPlan } from './level-freight';
import { pendingPurchases, purchasedVehicle } from './procurement';
import { COUPLER_GAP } from './track';
import type { PlannedFreightWagon } from './freight-planning';
import { transferPortal } from './freight-phases';
import { MAX_VISITING_TRAIN_LENGTH } from './traffic';
import {
  lineFor,
  serviceEngine,
  type LocomotiveAssignment,
} from './train-services';

export type StockTransfer = {
  neighbourId: FreightOrigin;
  stockIds: string[];
  yardTrack: string;
};

export function freightLengthLimit(s: GameState, origin: FreightOrigin) {
  return Math.min(MAX_VISITING_TRAIN_LENGTH, transferPortal(s, origin).zone);
}

export function assignmentFor(
  s: GameState,
  assignment?: LocomotiveAssignment,
): LocomotiveAssignment {
  const v = s.freight && s.vehicles[s.freight.locomotiveId];
  if (assignment) return assignment;
  return v
    ? { id: v.id, model: v.model, number: v.number }
    : lineFor(s, 'freight').locomotive;
}

function brakedOrder(
  s: GameState,
  origin: FreightOrigin,
  service: Vehicle[],
  ids: string[],
) {
  const rule = freightBrakeRule(s, origin);
  const orders = [
    ids,
    ...ids.map((last) => [...ids.filter((id) => id !== last), last]),
  ];
  return orders.find((order) =>
    manBrakes([...service, ...order.map((id) => s.vehicles[id])], rule),
  );
}

function purchasesAlong(
  s: GameState,
  origin: FreightOrigin,
  service: Vehicle[],
  stock: Vehicle[],
  room: number,
) {
  if (origin !== freightPlan(s).handover) return 0;
  const rule = freightBrakeRule(s, origin);
  const along: Vehicle[] = [];
  let length = 0;
  for (const v of pendingPurchases(s).map(purchasedVehicle)) {
    length += v.length + COUPLER_GAP;
    if (length > room || !manBrakes([...service, ...along, v, ...stock], rule))
      break;
    along.push(v);
  }
  return along.length;
}

function trainLength(vehicles: Vehicle[]) {
  return vehicles.reduce(
    (length, v, i) => length + v.length + (i ? COUPLER_GAP : 0),
    0,
  );
}

export function stockTrain(
  s: GameState,
  origin: FreightOrigin,
  ids: string[],
  assignment = assignmentFor(s),
) {
  const locomotive = serviceEngine(s, lineFor(s, 'freight'), assignment);
  const limit = freightLengthLimit(s, origin);
  const service = [locomotive, freightBaggage(s)];
  const base = trainLength([...service, ...ids.map((id) => s.vehicles[id])]);
  if (base > limit)
    throw Error(
      `Zug zu lang: ${Math.ceil(base)} m, höchstens ${Math.floor(limit)} m.`,
    );
  const stockIds = brakedOrder(s, origin, service, ids);
  if (!stockIds)
    throw Error('Zu wenig Bremsen: Wagen mit Bremserstand dazunehmen.');
  const stock = stockIds.map((id) => s.vehicles[id]);
  return {
    locomotive,
    base,
    limit,
    stockIds,
    wagons: [] as PlannedFreightWagon[],
    specs: [] as FreightWagonSpec[],
    purchaseCount: purchasesAlong(s, origin, service, stock, limit - base),
  };
}
