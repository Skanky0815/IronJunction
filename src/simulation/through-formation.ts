import type {
  GameState,
  ThroughServiceId,
  ThroughTraffic,
  Vehicle,
} from '../shared/types';
import {
  DEFAULT_FREIGHT_BRAKES,
  type FreightBrakeRule,
} from './freight-brakes';
import { capable, manBrakes, manBrakesUpTo } from './brake-manning';
import { serviceEntry } from './service-portals';
import {
  throughDrafts,
  throughPlan,
  throughVehicles,
  throughWagonIds,
} from './through-fleet';
import { lineFor, serviceEngine } from './train-services';
import { classAssignment } from './locomotive-assignment';
import type { Run } from './through-run';
import { goodsCars } from './through-pool';

export { manBrakes };
export type ThroughFormation = { order: string[]; brakemen: string[] };

export function throughBrakeRule(
  s: GameState,
  service: ThroughServiceId = 'goods',
): FreightBrakeRule {
  const rules = (['west', 'east'] as const).map(
    (side) =>
      s.network.lines.find(
        (l) => l.id === serviceEntry(s.network, service, side).lineId,
      )?.freightBraking ?? DEFAULT_FREIGHT_BRAKES,
  );
  return {
    speedKmh: Math.max(...rules.map((r) => r.speedKmh)),
    gradientPermille: Math.max(...rules.map((r) => r.gradientPermille)),
  };
}

export function chooseFormation(
  vehicles: Record<string, Vehicle>,
  locomotiveId: string,
  drafts: string[][],
  rule: FreightBrakeRule,
): ThroughFormation | null {
  for (const order of drafts) {
    const brakemen = manBrakesUpTo(
      [locomotiveId, ...order].map((id) => vehicles[id]),
      rule,
    );
    if (brakemen) return { order, brakemen };
  }
  return null;
}

export { goodsAlternative } from '../levels/network/goods-pool';
export function arrivingFormation({ s, service, t }: Run) {
  const current = s.vehicles[t.locomotiveId];
  const line = lineFor(s, service);
  const alternate =
    !line.fixedModel && t.visit > 0
      ? throughPlan(s, service).alternate
      : undefined;
  if (
    line.fixedModel ||
    (alternate &&
      [line.locomotive.model, alternate.model].includes(current.model))
  ) {
    const next =
      alternate && current.model === line.locomotive.model
        ? alternate
        : line.locomotive;
    if (current.model !== next.model) {
      const assignment = s.vehicles[next.id]
        ? classAssignment(s, next.model)
        : next;
      const loco = serviceEngine(s, line, assignment);
      delete s.vehicles[current.id];
      s.vehicles[loco.id] = loco;
      t.locomotiveId = loco.id;
    }
  }
  return formThroughTrain(s, service, t);
}

export function formThroughTrain(
  s: GameState,
  service: ThroughServiceId,
  t: ThroughTraffic,
): ThroughFormation {
  const train = throughPlan(s, service);
  const drafts = throughDrafts(train, s.seed, s.time);
  const rule = throughBrakeRule(s, service);
  if (train.pool) {
    const visit = t.visit + 1;
    const loco = s.vehicles[t.locomotiveId];
    const cars = goodsCars(train, s.seed, visit, rule, loco);
    Object.assign(s.vehicles, throughVehicles(train, cars));
  }
  const order = throughWagonIds(train);
  return (
    chooseFormation(s.vehicles, t.locomotiveId, drafts, rule) ?? {
      order,
      brakemen:
        train.formation === 'passenger'
          ? []
          : order.filter((id) => capable(s.vehicles[id])),
    }
  );
}
