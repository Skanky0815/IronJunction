import type { GameState, Vehicle } from '../shared/types';
import type { FreightOrigin } from './freight-direction';
import { freightBaggage } from './freight-fleet';
import { manBrakes } from './brake-manning';
import { freightBrakeRule } from './freight-brakes';
import { brakeFreightPlan, plannedVehicle } from './freight-brake-planning';
import { pendingPurchases, orderedVehicle } from './procurement';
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
  purchaseIds: string[];
  provided: PlannedFreightWagon[];
  deliveryOnly: boolean;
  yardTrack?: string;
};
type Formation = {
  origin: FreightOrigin;
  service: Vehicle[];
  purchases: Vehicle[];
  provided: PlannedFreightWagon[];
  limit: number;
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

function brakedPlans(s: GameState, f: Formation, stock: Vehicle[]) {
  const rule = freightBrakeRule(s, f.origin);
  const { service, purchases, provided, limit } = f;
  const behind = [...purchases, ...stock];
  if (!provided.length)
    return manBrakes([...service, ...behind], rule) ? [] : null;
  try {
    const plans = brakeFreightPlan(s, provided, service, behind, limit, rule);
    return plans.length === provided.length ? plans : null;
  } catch {
    return null;
  }
}

function brakedOrder(s: GameState, f: Formation, ids: string[]) {
  const orders = [
    ids,
    ...ids.map((last) => [...ids.filter((id) => id !== last), last]),
  ];
  for (const stockIds of orders) {
    const stock = stockIds.map((id) => s.vehicles[id]);
    const wagons = brakedPlans(s, f, stock);
    if (wagons) return { stockIds, wagons };
  }
  throw Error('Zu wenig Bremsen: Wagen mit Bremserstand dazunehmen.');
}

function trainLength(vehicles: Vehicle[]) {
  return vehicles.reduce(
    (length, v, i) => length + v.length + (i ? COUPLER_GAP : 0),
    0,
  );
}

function checkLength(s: GameState, f: Formation, stockIds: string[]) {
  const length = trainLength([
    ...f.service,
    ...f.provided.map((plan, i) => plannedVehicle(s, plan, i)),
    ...f.purchases,
    ...stockIds.map((id) => s.vehicles[id]),
  ]);
  if (length > f.limit)
    throw Error(
      `Zug zu lang: ${Math.ceil(length)} m, höchstens ${Math.floor(f.limit)} m.`,
    );
}

export function transferTrain(
  s: GameState,
  transfer: Omit<StockTransfer, 'yardTrack'>,
  assignment = assignmentFor(s),
) {
  const { neighbourId: origin, purchaseIds, provided } = transfer;
  const locomotive = serviceEngine(s, lineFor(s, 'freight'), assignment);
  const service = [locomotive, freightBaggage(s)];
  const limit = freightLengthLimit(s, origin);
  const purchases = pendingPurchases(s)
    .filter((p) => purchaseIds.includes(p.id))
    .map((p) => orderedVehicle(s, p));
  const formation = { origin, service, purchases, provided, limit };
  checkLength(s, formation, transfer.stockIds);
  const { stockIds, wagons } = brakedOrder(s, formation, transfer.stockIds);
  const stock = stockIds.map((id) => s.vehicles[id]);
  return {
    locomotive,
    base: trainLength([...service, ...stock]),
    limit,
    stockIds,
    wagons,
    specs: wagons.map((w) => w.spec),
    purchaseIds,
  };
}
