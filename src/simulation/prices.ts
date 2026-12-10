import type {
  Commodity,
  LedgerCategory,
  ServiceId,
  Vehicle,
} from '../shared/types';
import { HOUR } from './industries';
import { locomotiveClass } from './locomotive-classes';
import { wagonClass } from './wagon-classes';

export const OWN_FLEET = 'Rail & Freight';
export const START_BALANCE = 25000;
export const COAL_DELIVERY_TIME = 2 * HOUR;
export const COAL_LOTS = [2, 5, 10] as const;
export const LATE_FACTOR = 0.5;

export const FREIGHT_TARIFF: Record<Commodity, number> = {
  Rundholz: 6,
  Schnittholz: 9,
  Schotter: 4,
  Stückgut: 14,
  Expressgut: 22,
  Post: 18,
  Kohle: 5,
};
export const COAL_PRICE = { pit: 24, delivered: 42 };
export const WATER_PRICE = 1.2;
export const REPAIR_RATE = 0.002;
export const MISSED_STOP_PENALTY = 18;
export const NIGHT_FEE = 12;
export const EMERGENCY_CLEARANCE_PRICE = 2000;

export const TRAIN_FEE: Record<ServiceId, number> = {
  passenger: 18,
  freight: 30,
  express: 25,
  rapid: 25,
  goods: 22,
  special: 20,
};

export const INCOME: LedgerCategory[] = ['Fracht', 'Zugleistung'];
export const EXPENSES: LedgerCategory[] = [
  'Kohle',
  'Wasser',
  'Reparatur',
  'Unterhalt',
  'Beschaffung',
  'Personal',
  'Strafen',
];
export const CATEGORIES: LedgerCategory[] = [...INCOME, ...EXPENSES];

const RATES = {
  locomotive: { perTonne: 1000, step: 500, upkeep: 0.0005 },
  coach: { perTonne: 1100, step: 100, upkeep: 0.0003 },
  wagon: { perTonne: 550, step: 100, upkeep: 0.0003 },
};

export function roundMark(value: number) {
  return Math.round(value * 100) / 100;
}

function classWeight(model: string) {
  return locomotiveClass(model)?.weight ?? wagonClass(model)?.weight ?? null;
}

export function vehicleCosts(model: string, kind: Vehicle['kind'], weight = 0) {
  const rate = RATES[kind];
  const tonnes = classWeight(model) ?? weight;
  const purchase = Math.max(
    rate.step,
    Math.round((tonnes * rate.perTonne) / rate.step) * rate.step,
  );
  const upkeep = Math.max(0.5, Math.round(purchase * rate.upkeep * 2) / 2);
  return { purchase, upkeep };
}

export function ownVehicle(v: Pick<Vehicle, 'owner'>) {
  return v.owner === OWN_FLEET;
}

export function costFields(model: string, kind: Vehicle['kind'], weight = 0) {
  const { purchase, upkeep } = vehicleCosts(model, kind, weight);
  return { purchaseCost: purchase, operatingCost: upkeep };
}
