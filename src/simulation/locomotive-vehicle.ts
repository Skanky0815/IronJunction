import type { Vehicle } from '../shared/types';
import type { LocomotiveClass } from './locomotive-classes';
import { MAINTENANCE } from './maintenance';
import { OWN_FLEET, costFields } from './prices';
import { STANDARD_LIVERY } from './vehicle-variants';
function traction(c: LocomotiveClass) {
  return {
    length: c.length,
    weight: c.weight,
    fuel: c.fuel,
    water: c.water,
    sand: c.sand,
    power: c.power,
    tractiveEffort: c.tractiveEffort ?? 0,
    maxSpeed: c.maxSpeed,
  };
}

export function locomotiveVehicle(
  c: LocomotiveClass,
  id: string,
  number: string,
): Vehicle {
  return {
    id,
    number,
    kind: 'locomotive',
    administration: c.administration,
    model: c.model,
    ...traction(c),
    load: 0,
    capacity: 0,
    cargo: 'Leer',
    condition: 100,
    mileage: 0,
    operatingHours: 0,
    maintenanceInterval: MAINTENANCE.hours,
    maintained: { hours: 0, mileage: 0 },
    ...costFields(c.model, 'locomotive'),
    owner: OWN_FLEET,
    destination: null,
    orderId: null,
    facing: 1,
    brakeCab: false,
    livery: STANDARD_LIVERY,
    weathering: 0,
  };
}
