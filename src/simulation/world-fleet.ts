import type { GameState, Vehicle } from '../shared/types';
import { levelStock, stateLevel } from '../levels/catalog';
import type { CoachPlan, StockPlan } from '../levels/stock';
import { initialWagonFacing } from './vehicle-orientation';
import { stockFleet, stockVehicle } from './station-stock';
export { visitingFleet } from './freight-fleet';

export function matchesAdministration(
  vehicle: Vehicle,
  base: Vehicle,
  s?: GameState,
) {
  if (vehicle.administration === base.administration) return true;
  const level = s && stateLevel(s);
  return (
    vehicle.administration === 'preussen' &&
    !!level?.stock.trains.some((t) =>
      t.units.some(
        (u) =>
          u.id === base.id &&
          'wagon' in u &&
          u.administration !== undefined &&
          u.administration === base.administration,
      ),
    )
  );
}
export const initialFleet = stockFleet;
export function coachPlan(s: GameState) {
  return passengerPlan(levelStock(s));
}
function passengerPlan(stock: StockPlan) {
  const plan = stock.passenger;
  if (!plan) throw Error('Keine Personenzuggarnitur im Level.');
  return plan;
}
export function passengerStock(s: GameState) {
  return passengerFleet(levelStock(s), s.seed);
}
export function passengerFleet(stock: StockPlan, seed: number) {
  return coachSet(
    seed,
    stock.coachCondition,
    stock.passengerDestination ?? null,
    passengerPlan(stock),
  );
}
export function coachSet(
  seed: number,
  condition: number,
  destination: string | null,
  plan: CoachPlan,
): Record<string, Vehicle> {
  const fleet: Record<string, Vehicle> = {};
  const { order, baggage } = plan;
  for (const unit of [...order, baggage]) {
    if (Object.hasOwn(fleet, unit.id))
      throw Error('Doppelte Fahrzeugkennung ' + unit.id);
    const v = stockVehicle(unit);
    if (unit === baggage) v.facing = unit.facing ?? -1;
    else {
      v.condition = unit.condition ?? condition;
      v.facing = unit.facing ?? initialWagonFacing(v.id, seed);
    }
    v.owner = plan.owner;
    v.destination = destination;
    fleet[v.id] = v;
  }
  return fleet;
}
