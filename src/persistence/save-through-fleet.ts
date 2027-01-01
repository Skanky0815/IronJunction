import type { GameState, Vehicle, ThroughServiceId } from '../shared/types';
import { privateWagon } from '../shared/private-wagons';
import { throughBrakeRule } from '../simulation/through-formation';
import {
  throughPlan,
  throughVehicles,
  throughWagonIds,
} from '../simulation/through-fleet';
import { goodsCars } from '../simulation/through-pool';
import { wagonClassByKey } from '../simulation/service-formation';

export function knownThroughFleet(
  s: GameState,
  base: GameState,
  service: ThroughServiceId,
  known: Record<string, Vehicle>,
) {
  const train = throughPlan(base, service, s.vehicles);
  if (!train.pool) return throughVehicles(train);
  const t = s[service]!;
  const models = new Set(
    throughWagonIds(train).map((id) => s.vehicles[id]?.model),
  );
  const historical = [...models].some((model) => model && privateWagon(model));
  const cars = goodsCars(
    train,
    s.seed,
    t.visit,
    throughBrakeRule(base, service),
    known[t.locomotiveId as string],
    historical || models.has(wagonClassByKey(train.pool.tank.key)!.model),
    models.has(wagonClassByKey(train.pool.coal.key)!.model),
    historical,
  );
  return throughVehicles(train, cars);
}
