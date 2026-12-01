import type { Vehicle } from '../shared/types';
import { initialWagonFacing } from './vehicle-orientation';

const DEFAULT_SEED = 294691;
const INITIAL_VEHICLE_COUNT = 7;

function identity(id: string, i: number) {
  const open = i <= 3;
  return {
    id,
    number:
      i === 0
        ? 'K.P.E.V. T 3 · 6101'
        : `K.P.E.V. ${open ? 'Om' : 'G'} ${41200 + i}`,
    kind: i === 0 ? ('locomotive' as const) : ('wagon' as const),
    model:
      i === 0
        ? 'Preußische T 3'
        : open
          ? 'Om · Offener Verbandswagen'
          : 'G · Gedeckter Verbandswagen',
  };
}

function massAndCapacity(i: number) {
  return {
    length: i === 0 ? 8.591 : i <= 3 ? 8.5 : 9.6,
    weight: i === 0 ? 32 : i <= 3 ? 7.8 : 9.3,
    load: i > 3 ? 8 : 0,
    capacity: i === 0 ? 0 : 15,
  };
}

function traction(i: number) {
  return {
    fuel: i === 0 ? 1000 : 0,
    water: i === 0 ? 4000 : 0,
    power: i === 0 ? 213 : 0,
    tractiveEffort: i === 0 ? 70 : 0,
    maxSpeed: i === 0 ? 40 : 65,
  };
}

function initialVehicle(i: number): Vehicle {
  const id = i === 0 ? 'lok-01' : `wagen-0${i}`;
  return {
    ...identity(id, i),
    ...massAndCapacity(i),
    cargo: 'Leer',
    condition: 98 - i,
    mileage: 0,
    ...traction(i),
    operatingHours: 0,
    maintenanceInterval: 500,
    purchaseCost: i === 0 ? 65000 : 8000,
    operatingCost: i === 0 ? 25 : 2,
    owner: 'Rail & Freight',
    destination: null,
    orderId: null,
    facing: i === 0 ? 1 : initialWagonFacing(id),
  };
}

export function initialFleet(): Record<string, Vehicle> {
  const vehicles: Record<string, Vehicle> = {};
  for (let i = 0; i < INITIAL_VEHICLE_COUNT; i++) {
    const vehicle = initialVehicle(i);
    vehicles[vehicle.id] = vehicle;
  }
  return vehicles;
}

function g8Locomotive(base: Record<string, Vehicle>): Vehicle {
  return {
    ...base['lok-01'],
    id: 'g8-01',
    facing: 1,
    number: 'K.P.E.V. G 8.1 · 5159',
    model: 'Preußische G 8.1',
    length: 18.29,
    weight: 113,
    power: 927,
    tractiveEffort: 183,
    maxSpeed: 55,
    fuel: 7000,
    water: 16500,
    owner: 'Streckendienst Lindenau',
    destination: 'Falkenried · Übergabe III',
  };
}

function visitingWagon(
  base: Record<string, Vehicle>,
  i: number,
  visit: number,
  seed: number,
): Vehicle {
  const id = visit === 1 ? `zug-wagen-${i}` : `zug-${visit}-wagen-${i}`;
  return {
    ...base[`wagen-0${i}`],
    id,
    facing: initialWagonFacing(id, seed),
    load: 0,
    cargo: 'Leer',
    orderId: null,
    number: `K.P.E.V. ${i <= 3 ? 'Om' : 'G'} ${52100 + (visit - 1) * 6 + i}`,
    owner: 'Streckendienst Lindenau',
    destination: i <= 3 ? 'Schotterwerk' : 'Sägewerk',
  };
}

export function visitingFleet(
  base: Record<string, Vehicle>,
  visit = 1,
  seed = DEFAULT_SEED,
): Record<string, Vehicle> {
  const g8 = g8Locomotive(base);
  const fleet: Record<string, Vehicle> = { [g8.id]: g8 };
  for (let i = 1; i <= 6; i++) {
    const wagon = visitingWagon(base, i, visit, seed);
    fleet[wagon.id] = wagon;
  }
  return fleet;
}

function t11Locomotive(base: Record<string, Vehicle>): Vehicle {
  return {
    ...base['lok-01'],
    id: 't11-01',
    facing: 1,
    number: 'K.P.E.V. T 11 · 7510',
    model: 'Preußische T 11',
    length: 11.19,
    weight: 62.6,
    power: 500,
    tractiveEffort: 110,
    maxSpeed: 80,
    fuel: 2500,
    water: 7400,
    owner: 'Personenverkehr',
    destination: 'Falkenried',
    orderId: null,
  };
}

function coachClass(i: number) {
  return i === 1
    ? { code: 'B3', roman: 'II' }
    : i === 3
      ? { code: 'D3', roman: 'IV' }
      : { code: 'C3', roman: 'III' };
}

function passengerCoach(
  base: Record<string, Vehicle>,
  i: number,
  seed: number,
): Vehicle {
  const id = `personenwagen-${i}`;
  const { code, roman } = coachClass(i);
  return {
    ...base['wagen-04'],
    id,
    facing: initialWagonFacing(id, seed),
    number: `K.P.E.V. ${code} ${32100 + i}`,
    kind: 'coach',
    model: `Preußischer Abteilwagen · ${roman}. Klasse`,
    length: 12.0,
    weight: 17,
    capacity: 6,
    load: 3,
    cargo: 'Reisende',
    fuel: 0,
    water: 0,
    owner: 'Personenverkehr',
    destination: 'Westhafen',
    orderId: null,
  };
}

export function passengerFleet(
  base: Record<string, Vehicle>,
  seed = DEFAULT_SEED,
): Record<string, Vehicle> {
  const fleet: Record<string, Vehicle> = {};
  fleet['t11-01'] = t11Locomotive(base);
  for (let i = 1; i <= 3; i++) {
    const coach = passengerCoach(base, i, seed);
    fleet[coach.id] = coach;
  }
  return fleet;
}
