import { MAINTENANCE } from './maintenance';
import type { Vehicle } from '../shared/types';
import type { Railway } from '../shared/railways';
import { initialWagonFacing } from './vehicle-orientation';
import { locomotiveClass } from './locomotive-classes';
import { wagonClass, wagonSpec } from './wagon-classes';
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
const START_RAILWAYS: Partial<Record<string, Railway>> = {
  'wagen-02': 'bayern',
  'wagen-03': 'baden',
  'wagen-05': 'sachsen',
};

export function matchesAdministration(vehicle: Vehicle, base: Vehicle) {
  return (
    vehicle.administration === base.administration ||
    (vehicle.administration === 'preussen' &&
      Object.hasOwn(START_RAILWAYS, base.id))
  );
}

function identity(id: string, i: number) {
  const open = i <= 3;
  return {
    id,
    number: i === 0 ? 'T 3 · 6101' : `${open ? 'Om' : 'G'} ${41200 + i}`,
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
    sand: i === 0 ? T3.sand / 2 : 0,
    power: i === 0 ? 213 : 0,
    tractiveEffort: i === 0 ? 70 : 0,
    maxSpeed:
      i === 0 ? T3.maxSpeed : wagonClass(identity('', i).model)!.maxSpeed,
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
    administration: i ? (START_RAILWAYS[id] ?? 'preussen') : T3.administration,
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

export { visitingFleet } from './freight-fleet';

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
  const { mark: code, model, suppliers } = coachClass(i);
  return {
    ...base['wagen-04'],
    administration: suppliers[0],
    id,
    facing: initialWagonFacing(id, seed),
    number: `${code} ${32100 + i}`,
    kind: 'coach',
    model,
    ...wagonSpec(model, true),
    ...costFields(model, 'coach'),
    maxSpeed: wagonClass(model)!.maxSpeed,
    capacity: 6,
    load: 3,
    cargo: 'Reisende',
    fuel: 0,
    water: 0,
    sand: 0,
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
