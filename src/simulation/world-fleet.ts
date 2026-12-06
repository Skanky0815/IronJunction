import { MAINTENANCE } from './maintenance';
import type { Vehicle } from '../shared/types';
import { initialWagonFacing } from './vehicle-orientation';
import { locomotiveClass } from './locomotive-classes';
import { wagonVehicle } from './wagon-vehicles';
import { wagonSpec } from './wagon-classes';
import { PASSENGER_BAGGAGE, baggageWagon } from './passenger-baggage';
import { STANDARD_LIVERY } from './vehicle-variants';
import { wagonClasses } from './wagon-classes';
import { OWN_FLEET, costFields } from './prices';

const T3 = locomotiveClass('Preußische T 3')!;

const DEFAULT_SEED = 294691;
const INITIAL_VEHICLE_COUNT = 7;
const OPEN_MODEL = 'Om · Offener Verbandswagen';
const COVERED_MODEL = 'G · Gedeckter Verbandswagen';
const BRAKE_CAB_WAGONS = [3, 4, 6];

function identity(id: string, i: number) {
  const open = i <= 3;
  return {
    id,
    number:
      i === 0
        ? 'K.P.E.V. T 3 · 6101'
        : `K.P.E.V. ${open ? 'Om' : 'G'} ${41200 + i}`,
    kind: i === 0 ? ('locomotive' as const) : ('wagon' as const),
    model: i === 0 ? 'Preußische T 3' : open ? OPEN_MODEL : COVERED_MODEL,
  };
}

function massAndCapacity(i: number) {
  if (i === 0)
    return {
      length: T3.length,
      weight: T3.weight,
      load: 0,
      capacity: 0,
      brakeCab: false,
    };
  const model = i <= 3 ? OPEN_MODEL : COVERED_MODEL;
  return {
    ...wagonSpec(model, BRAKE_CAB_WAGONS.includes(i)),
    load: i > 3 ? 8 : 0,
    capacity: 15,
  };
}

function traction(i: number) {
  return {
    fuel: i === 0 ? T3.fuel / 2 : 0,
    water: i === 0 ? T3.water / 2 : 0,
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
    livery: STANDARD_LIVERY,
    weathering: 0,
    cargo: 'Leer',
    condition: 98 - i,
    mileage: 0,
    ...traction(i),
    operatingHours: 0,
    maintenanceInterval: i === 0 ? MAINTENANCE.hours : 500,
    maintained: { hours: 0, mileage: 0 },
    ...costFields(identity(id, i).model, identity(id, i).kind),
    owner: OWN_FLEET,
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

function visitingWagon(
  base: Record<string, Vehicle>,
  i: number,
  visit: number,
  seed: number,
): Vehicle {
  const id = visit === 1 ? `zug-wagen-${i}` : `zug-${visit}-wagen-${i}`;
  return {
    ...visitingBase(base, i, id, visit),
    id,
    facing: initialWagonFacing(id, seed),
    load: 0,
    cargo: 'Leer',
    orderId: null,
    owner: 'Streckendienst Lindenau',
    destination: i <= 3 ? 'Schotterwerk' : 'Sägewerk',
  };
}

function visitingBase(
  base: Record<string, Vehicle>,
  i: number,
  id: string,
  visit: number,
): Vehicle {
  const key = visit % 2 ? null : i === 2 ? 'ommk' : i === 3 ? 'otmmk' : null;
  const c = key ? wagonClasses.find((c) => c.key === key)! : null;
  const number = `K.P.E.V. ${c?.mark ?? (i <= 3 ? 'Om' : 'G')} ${52100 + (visit - 1) * 6 + i}`;
  return c
    ? wagonVehicle(c, { id, number, owner: 'Streckendienst Lindenau' })
    : { ...base[`wagen-0${i}`], number };
}

export function visitingFleet(
  base: Record<string, Vehicle>,
  visit = 1,
  seed = DEFAULT_SEED,
): Record<string, Vehicle> {
  const fleet: Record<string, Vehicle> = {};
  for (let i = 1; i <= 6; i++) {
    const wagon = visitingWagon(base, i, visit, seed);
    fleet[wagon.id] = wagon;
  }
  return fleet;
}

function coachClass(i: number) {
  const key = i === 1 ? 'b3' : i === 3 ? 'd3' : 'c3';
  return wagonClasses.find((c) => c.key === key)!;
}

function passengerCoach(
  base: Record<string, Vehicle>,
  i: number,
  seed: number,
): Vehicle {
  const id = `personenwagen-${i}`;
  const { mark: code, model } = coachClass(i);
  return {
    ...base['wagen-04'],
    id,
    facing: initialWagonFacing(id, seed),
    number: `K.P.E.V. ${code} ${32100 + i}`,
    kind: 'coach',
    model,
    ...wagonSpec(model, true),
    ...costFields(model, 'coach'),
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
  for (let i = 1; i <= 4; i++) {
    const coach = passengerCoach(base, i, seed);
    fleet[coach.id] = coach;
  }
  fleet[PASSENGER_BAGGAGE] = baggageWagon();
  return fleet;
}
