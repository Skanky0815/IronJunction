import type { Vehicle } from '../shared/types';
import { wagonSpec, type WagonClass } from './wagon-classes';
import { initialWagonFacing } from './vehicle-orientation';

export type WagonIdentity = {
  id: string;
  number: string;
  owner: string;
  brakeCab?: boolean;
};

const WAGON_SPEED = 65;

function wagonBase(c: WagonClass) {
  return {
    kind: c.group === 'Person' ? ('coach' as const) : ('wagon' as const),
    model: c.model,
    load: 0,
    capacity: c.group === 'Person' ? 0 : c.capacity,
    cargo: 'Leer',
    condition: 100,
    mileage: 0,
    fuel: 0,
    water: 0,
    power: 0,
    tractiveEffort: 0,
    maxSpeed: WAGON_SPEED,
    operatingHours: 0,
    maintenanceInterval: 500,
    purchaseCost: 8000,
    operatingCost: 2,
  };
}

export function wagonVehicle(c: WagonClass, who: WagonIdentity): Vehicle {
  return {
    ...wagonBase(c),
    ...wagonSpec(c.model, who.brakeCab ?? false),
    id: who.id,
    number: who.number,
    owner: who.owner,
    destination: null,
    orderId: null,
    facing: initialWagonFacing(who.id),
  };
}
