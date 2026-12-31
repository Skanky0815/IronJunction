import type { GameState, Vehicle } from '../shared/types';
import type { PlannedFreightWagon } from './freight-planning';
import { visitingWagon, transferFleet } from './freight-fleet';
import { COUPLER_GAP } from './track';
import { wagonClasses } from './wagon-classes';
import { wagonVariantOptions } from './vehicle-variants';
import {
  brakeEquipment,
  freightBrakeReport,
  freightBrakeReason,
  type FreightBrakeRule,
} from './freight-brakes';
import { manBrakes } from './brake-manning';

type Formation = {
  state: GameState;
  plans: PlannedFreightWagon[];
  service: Vehicle[];
  purchases: Vehicle[];
  limit: number;
  rule: FreightBrakeRule;
};

export function plannedVehicle(
  s: GameState,
  plan: PlannedFreightWagon,
  index: number,
) {
  return {
    ...visitingWagon(plan.spec, 1, index + 1, s.seed, transferFleet(s)),
    id: `brake-plan-${index}`,
    load: plan.amount,
  };
}

function vehicles(f: Formation) {
  return [
    ...f.service,
    ...f.plans.map((p, i) => plannedVehicle(f.state, p, i)),
    ...f.purchases,
  ];
}

function length(f: Formation) {
  const all = vehicles(f);
  return all.reduce((sum, v, i) => sum + v.length + (i ? COUPLER_GAP : 0), 0);
}

function brakedSpec(plan: PlannedFreightWagon) {
  const c = wagonClasses.find((c) => c.key === plan.spec.classKey)!;
  if (c.brakeAlternative) {
    const other = wagonClasses.find((w) => w.key === c.brakeAlternative)!;
    return { classKey: other.key, brakeCab: other.cab !== 'none' };
  }
  if (plan.spec.brakeCab || !wagonVariantOptions(c).brakeCab.includes(true))
    return null;
  return { ...plan.spec, brakeCab: true };
}

function upgrade(f: Formation, run: string[]) {
  for (let i = f.plans.length - 1; i >= 0; i--) {
    const plan = f.plans[i];
    if (run.length && !run.includes(`brake-plan-${i}`)) continue;
    const spec = brakedSpec(plan);
    if (!spec) continue;
    const old = plannedVehicle(f.state, plan, i);
    const improved = { ...plan, spec };
    const next = plannedVehicle(f.state, improved, i);
    if (brakeEquipment(next).handWeight <= brakeEquipment(old).handWeight)
      continue;
    if (length(f) + next.length - old.length > f.limit + 1e-6) continue;
    f.plans[i] = improved;
    return true;
  }
  return false;
}

export function brakeFreightPlan(
  state: GameState,
  plans: PlannedFreightWagon[],
  service: Vehicle[],
  purchases: Vehicle[],
  limit: number,
  rule: FreightBrakeRule,
) {
  const f: Formation = {
    state,
    plans: structuredClone(plans),
    service,
    purchases,
    limit,
    rule,
  };
  for (;;) {
    if (manBrakes(vehicles(f), rule)) return f.plans;
    const report = freightBrakeReport(vehicles(f), rule);
    if (upgrade(f, report.unbrakedIds)) continue;
    if (f.plans.length) {
      f.plans.pop();
      continue;
    }
    throw Error(
      freightBrakeReason(vehicles(f), rule) ??
        'Keine ausreichend gebremste Übergabe möglich.',
    );
  }
}
