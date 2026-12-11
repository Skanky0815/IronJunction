import type { Vehicle } from '../shared/types';
import {
  brakeEquipment,
  freightBrakeReport,
  MAX_UNBRAKED_AXLES,
  servedBrake,
  type FreightBrakeRule,
} from './freight-brakes';
import { formationViolations } from './transfer-formation';
import { tailViolation } from './transfer-formation-rules';
import { formationCapKmh } from './brake-vmax';

export const capable = (v: Vehicle) => brakeEquipment(v).handWeight > 0;
const axlesOf = (vehicles: Vehicle[]) =>
  vehicles.reduce((sum, v) => sum + brakeEquipment(v).axles, 0);

function spread(wagons: Vehicle[], men: Set<string>) {
  let axles = 0,
    last = -1;
  for (let i = 0; i < wagons.length; i++) {
    if (servedBrake(wagons[i], [...men]) > 0) {
      axles = 0;
      last = -1;
      continue;
    }
    if (capable(wagons[i])) last = i;
    axles += axlesOf([wagons[i]]);
    if (axles <= MAX_UNBRAKED_AXLES) continue;
    if (last < 0) return false;
    men.add(wagons[last].id);
    axles = axlesOf(wagons.slice(last + 1, i + 1));
    last = -1;
  }
  return true;
}

function coverTail(
  vehicles: Vehicle[],
  men: Set<string>,
  rule: FreightBrakeRule,
) {
  const wagons = vehicles.filter((v) => v.kind !== 'locomotive');
  while (
    tailViolation(vehicles, [...men], rule.gradientPermille, rule.speedKmh)
      .length
  ) {
    const last = wagons.findLast((v) => capable(v) && !men.has(v.id));
    if (!last) return false;
    men.add(last.id);
  }
  return true;
}

function coverWeight(
  vehicles: Vehicle[],
  men: Set<string>,
  rule: FreightBrakeRule,
) {
  for (;;) {
    const report = freightBrakeReport(vehicles, rule, [...men]);
    if (report.brakeWeight + 1e-6 >= report.requiredWeight) return true;
    const next = vehicles.findLast((v) => capable(v) && !men.has(v.id));
    if (!next) return false;
    men.add(next.id);
  }
}

export function manBrakes(vehicles: Vehicle[], rule: FreightBrakeRule) {
  const wagons = vehicles.filter((v) => v.kind !== 'locomotive');
  const men = new Set<string>();
  if (wagons[0] && capable(wagons[0])) men.add(wagons[0].id);
  if (
    !spread(wagons, men) ||
    !coverTail(vehicles, men, rule) ||
    !coverWeight(vehicles, men, rule)
  )
    return null;
  const brakemen = wagons.filter((v) => men.has(v.id)).map((v) => v.id);
  const report = freightBrakeReport(vehicles, rule, brakemen);
  return formationViolations(vehicles, brakemen, rule, report).length
    ? null
    : brakemen;
}

const MANNING_STEP = 5;

export function manBrakesUpTo(
  vehicles: Vehicle[],
  rule: FreightBrakeRule,
  capKmh = formationCapKmh(vehicles),
) {
  for (let v = Math.floor(capKmh); v > rule.speedKmh; v -= MANNING_STEP) {
    const men = manBrakes(vehicles, { ...rule, speedKmh: v });
    if (men) return men;
  }
  return manBrakes(vehicles, rule);
}
