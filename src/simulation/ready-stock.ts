import { branchAt } from './branch-station';
import type { GameState, IndustryId, Vehicle } from '../shared/types';
import { EPSILON } from './economy-state';
import type { FreightOrigin } from './freight-direction';
import { freightBaggage, freightVanId } from './freight-fleet';
import { plannedVehicle } from './freight-brake-planning';
import { foreignFreightModel } from './freight-locomotive';
import {
  planFreightWagons,
  type PlannedFreightWagon,
} from './freight-planning';
import { freightLengthLimit } from './freight-stock-train';
import { industry } from './industries';
import { freightPlan } from './level-freight';
import { locomotiveClass } from './locomotive-classes';
import { pendingPurchases, orderedVehicle } from './procurement';
import { stockAt } from './transfer-wagon-need';
import { wagonClass } from './wagon-classes';

export type ReadyWagon = {
  id: string;
  source: 'stock' | 'purchase' | 'provided';
  vehicle: Vehicle;
  track: string | null;
  destination: IndustryId | null;
};

function parkedAt(s: GameState, id: string) {
  return s.transfers.parkedWagons.find((w) => w.vehicleId === id);
}

function orderOf(s: GameState, id: string) {
  return s.orders.find((o) => o.vehicleId === id && o.phase !== 'collected');
}

function dispatchable(s: GameState, neighbourId: string, id: string) {
  const wagon = s.vehicles[id];
  if (!wagonClass(wagon.model)?.goods || parkedAt(s, id)?.move) return false;
  const order = orderOf(s, id);
  if (!order) return wagon.load <= EPSILON;
  return (
    order.operation === 'unload' &&
    (order.from === neighbourId ||
      (neighbourId === 'lindenau' && branchAt(s, order.from))) &&
    order.phase === 'pending' &&
    !industry(order.to, s).external &&
    wagon.load > EPSILON
  );
}

function broughtBack(s: GameState, neighbourId: string) {
  const f = s.freight;
  if (
    f?.phase !== 'complete' ||
    (f.collectionOrigin ?? freightPlan(s).handover) !== neighbourId
  )
    return [];
  const service = [f.locomotiveId, freightVanId(s)];
  return (
    s.consists
      .find((c) => c.id === f.consistId && c.offstage)
      ?.vehicleIds.filter((id) => !service.includes(id)) ?? []
  );
}

export function readyStock(s: GameState, neighbourId: string): ReadyWagon[] {
  return [
    ...new Set([...stockAt(s, neighbourId), ...broughtBack(s, neighbourId)]),
  ]
    .filter((id) => dispatchable(s, neighbourId, id))
    .map((id) => ({
      id,
      source: 'stock',
      vehicle: s.vehicles[id],
      track: parkedAt(s, id)?.track ?? null,
      destination: orderOf(s, id)?.to ?? null,
    }));
}

function purchases(s: GameState, neighbourId: string): ReadyWagon[] {
  if (freightPlan(s).handover !== neighbourId) return [];
  return pendingPurchases(s)
    .map((p) => orderedVehicle(s, p))
    .map((vehicle) => ({
      id: vehicle.id,
      source: 'purchase',
      vehicle,
      track: null,
      destination: null,
    }));
}

const providedId = (p: PlannedFreightWagon, i: number) =>
  `stellt-${i}-${p.transportId}-${p.spec.classKey}`;

export function providedPlans(s: GameState, neighbourId: FreightOrigin) {
  const handover = freightPlan(s).handover === neighbourId;
  const engine = locomotiveClass(foreignFreightModel(s))!.length;
  return planFreightWagons(
    s,
    (s.freight?.visit ?? 0) + 1,
    engine + freightBaggage(s).length,
    freightLengthLimit(s, neighbourId),
    handover
      ? undefined
      : (t) => t.from === neighbourId || t.to === neighbourId,
  ).map((plan, i) => ({ id: providedId(plan, i), plan }));
}

function provided(s: GameState, neighbourId: FreightOrigin): ReadyWagon[] {
  return providedPlans(s, neighbourId).map(({ id, plan }, i) => {
    const t = s.economy.transports.find((t) => t.id === plan.transportId)!;
    const loaded = plan.operation === 'unload';
    const vehicle = plannedVehicle(s, plan, i);
    return {
      id,
      source: 'provided',
      vehicle: {
        ...vehicle,
        load: loaded ? plan.amount : 0,
        cargo: loaded ? t.commodity : vehicle.cargo,
      },
      track: null,
      destination: loaded ? t.to : null,
    };
  });
}

export function transferChoice(s: GameState, neighbourId: FreightOrigin) {
  if (branchAt(s, neighbourId)) return readyStock(s, neighbourId);
  return [
    ...readyStock(s, neighbourId),
    ...purchases(s, neighbourId),
    ...provided(s, neighbourId),
  ];
}
