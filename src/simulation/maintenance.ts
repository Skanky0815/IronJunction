import type { Vehicle } from '../shared/types';
import { ownVehicle } from './prices';

export const MAINTENANCE = {
  hours: 4,
  km: 80,
  condition: 70,
  duration: 600,
  rate: 0.005,
  wear: 3,
};

export function maintenanceLeft(v: Vehicle) {
  return {
    hours: v.maintenanceInterval - (v.operatingHours - v.maintained.hours),
    km: MAINTENANCE.km - (v.mileage - v.maintained.mileage),
  };
}

export function maintenanceDue(v: Vehicle) {
  if (v.kind !== 'locomotive' || !ownVehicle(v) || v.loan) return false;
  const left = maintenanceLeft(v);
  return left.hours <= 0 || left.km <= 0 || v.condition < MAINTENANCE.condition;
}

export function completeMaintenance(v: Vehicle) {
  v.maintained = { hours: v.operatingHours, mileage: v.mileage };
  v.condition = 100;
}

export function wearFactor(v: Vehicle) {
  return maintenanceDue(v) ? MAINTENANCE.wear : 1;
}

export const COAL_PER_METER = 0.01;
export const WATER_PER_METER = 0.08;
export function tractionUse(meters: number) {
  return { fuel: meters * COAL_PER_METER, water: meters * WATER_PER_METER };
}
