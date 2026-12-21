import type {
  FreightWagonSpec,
  GameState,
  NeighbourWagonRequest,
  Vehicle,
} from '../shared/types';
import { freightBaggage } from './freight-fleet';
import { manBrakes } from './brake-manning';
import { freightBrakeRule } from './freight-brakes';
import { availableWagonsForNeed } from './transfer-wagon-need';
import { COUPLER_GAP } from './track';
import type { PlannedFreightWagon } from './freight-planning';

export const WAGONS_NOT_READY = 'Angeforderte Wagen noch nicht verfügbar.';

export function freightNeedPlan(
  s: GameState,
  locomotive: Vehicle,
  limit: number,
  request: NeighbourWagonRequest,
  stockIds: string[],
) {
  if (!availableStock(s, request, stockIds)) throw Error(WAGONS_NOT_READY);
  const base = stockTrainLength(s, locomotive, request, stockIds, limit);
  return {
    locomotive,
    base,
    limit,
    wagons: [] as PlannedFreightWagon[],
    specs: [] as FreightWagonSpec[],
    purchaseCount: 0,
    stockIds,
  };
}

function availableStock(
  s: GameState,
  request: NeighbourWagonRequest,
  stockIds: string[],
) {
  return (
    stockIds.length === request.need.count &&
    availableWagonsForNeed(
      s,
      request.neighbourId,
      request.need,
      undefined,
      stockIds,
    ).length === stockIds.length
  );
}

function stockTrainLength(
  s: GameState,
  locomotive: Vehicle,
  request: NeighbourWagonRequest,
  stockIds: string[],
  limit: number,
) {
  const vehicles = [
    locomotive,
    freightBaggage(s),
    ...stockIds.map((id) => s.vehicles[id]),
  ];
  const base = vehicles.reduce(
    (length, v, i) => length + v.length + (i ? COUPLER_GAP : 0),
    0,
  );
  if (
    base > limit ||
    !manBrakes(vehicles, freightBrakeRule(s, request.neighbourId))
  )
    throw Error(WAGONS_NOT_READY);
  return base;
}
