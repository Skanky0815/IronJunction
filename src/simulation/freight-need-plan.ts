import type {
  FreightWagonSpec,
  GameState,
  NeighbourWagonRequest,
  Vehicle,
} from '../shared/types';
import { freightBaggage, visitingWagon } from './freight-fleet';
import { manBrakes } from './brake-manning';
import { freightBrakeRule } from './freight-brakes';
import { planFreightWagons } from './freight-planning';
import { brakeFreightPlan } from './freight-brake-planning';
import { wagonClasses } from './wagon-classes';
import { availableWagonsForNeed } from './transfer-wagon-need';
import { COUPLER_GAP } from './track';
import { wagonVariantOptions } from './vehicle-variants';

export const WAGONS_NOT_READY = 'Angeforderte Wagen noch nicht verfügbar.';

function emptySpecs(
  request: NeighbourWagonRequest,
  count: number,
): FreightWagonSpec[] {
  const wagon = wagonClasses.find((c) => c.key === request.need.classKey)!;
  const brakeCab = wagonVariantOptions(wagon).brakeCab.includes(true);
  return Array.from({ length: count }, () => ({
    classKey: wagon.key,
    brakeCab,
  }));
}

type NeedDelivery = {
  locomotive: Vehicle;
  service: Vehicle[];
  limit: number;
  base: number;
  rule: ReturnType<typeof freightBrakeRule>;
  stockIds: string[];
};

function emptyDelivery(
  s: GameState,
  visit: number,
  request: NeighbourWagonRequest,
  plan: NeedDelivery,
) {
  const { locomotive, service, limit, base, rule, stockIds } = plan;
  const specs = emptySpecs(request, request.need.count - stockIds.length);
  const wagons = specs.map((spec, i) =>
    visitingWagon(spec, visit, i + 1, s.seed),
  );
  const length =
    base + wagons.reduce((sum, wagon) => sum + wagon.length + COUPLER_GAP, 0);
  if (length > limit || !manBrakes([...service, ...wagons], rule))
    throw Error(WAGONS_NOT_READY);
  return {
    locomotive,
    base,
    limit,
    wagons: [],
    specs,
    purchaseCount: 0,
    stockIds,
  };
}

function planRequestedCargo(
  s: GameState,
  visit: number,
  request: NeighbourWagonRequest,
  p: NeedDelivery,
  missing: number,
) {
  const need = request.need;
  return missing
    ? planFreightWagons(
        s,
        visit,
        p.base,
        p.limit,
        (t) =>
          t.from === request.neighbourId &&
          t.to === need.destination &&
          t.commodity === need.commodity,
        { classKey: need.classKey, maxWagons: missing },
      )
    : [];
}

function loadedDelivery(
  s: GameState,
  visit: number,
  request: NeighbourWagonRequest,
  p: NeedDelivery,
) {
  const need = request.need;
  const missing = need.count - p.stockIds.length;
  const plans = planRequestedCargo(s, visit, request, p, missing);
  if (!plans.length && !manBrakes(p.service, p.rule))
    throw Error(WAGONS_NOT_READY);
  const wagons = brakeFreightPlan(plans, p.service, [], p.limit, p.rule);
  if (
    wagons.length !== missing ||
    wagons.some((w) => w.spec.classKey !== need.classKey)
  )
    throw Error(WAGONS_NOT_READY);
  return {
    locomotive: p.locomotive,
    base: p.base,
    limit: p.limit,
    wagons,
    specs: wagons.map((w) => w.spec),
    purchaseCount: 0,
    stockIds: p.stockIds,
  };
}

export function freightNeedPlan(
  s: GameState,
  visit: number,
  locomotive: Vehicle,
  limit: number,
  request: NeighbourWagonRequest,
) {
  const stockIds = availableWagonsForNeed(s, request.neighbourId, request.need);
  const service = [
    locomotive,
    freightBaggage(),
    ...stockIds.map((id) => s.vehicles[id]),
  ];
  const base = service.reduce(
    (length, v, i) => length + v.length + (i ? COUPLER_GAP : 0),
    0,
  );
  const rule = freightBrakeRule(s, request.neighbourId);
  const plan = { locomotive, service, limit, base, rule, stockIds };
  if (base > limit) throw Error(WAGONS_NOT_READY);
  return request.need.loaded
    ? loadedDelivery(s, visit, request, plan)
    : emptyDelivery(s, visit, request, plan);
}
