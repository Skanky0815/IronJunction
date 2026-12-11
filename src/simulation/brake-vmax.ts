import type { Vehicle } from '../shared/types';
import { freightBrakeReport, type FreightBrakeRule } from './freight-brakes';
import { tailViolation } from './transfer-formation-rules';
import { LINE_VMAX_KMH } from './line-speed';

export function formationCapKmh(vehicles: Vehicle[]) {
  return Math.min(LINE_VMAX_KMH, ...vehicles.map((v) => v.maxSpeed));
}

export function brakesHold(
  vehicles: Vehicle[],
  rule: FreightBrakeRule,
  brakemen: string[],
) {
  return (
    freightBrakeReport(vehicles, rule, brakemen).safe &&
    !tailViolation(vehicles, brakemen, rule.gradientPermille, rule.speedKmh)
      .length
  );
}

export function brakeVmaxKmh(
  vehicles: Vehicle[],
  rule: FreightBrakeRule,
  brakemen: string[],
  capKmh: number,
) {
  if (!vehicles.some((v) => v.kind !== 'locomotive')) return Infinity;
  let low = rule.speedKmh,
    high = Math.floor(Math.min(capKmh, LINE_VMAX_KMH * 2));
  while (high > low) {
    const mid = Math.ceil((low + high) / 2);
    if (brakesHold(vehicles, { ...rule, speedKmh: mid }, brakemen)) low = mid;
    else high = mid - 1;
  }
  return low;
}
