import { a2Variant } from '../shared/a2';
import type { Railway } from '../shared/railways';
import type { Vehicle } from '../shared/types';
import { wagonSpec, type WagonClass } from './wagon-classes';
import { initialWagonFacing } from './vehicle-orientation';
import { costFields } from './prices';
import {
  allowedVariant,
  standardVariant,
  wagonVariantOptions,
  type VehicleVariant,
} from './vehicle-variants';

export type WagonIdentity = {
  id: string;
  number: string;
  owner: string;
  administration?: Railway;
};

function wagonBase(c: WagonClass) {
  return {
    kind: c.group === 'Person' ? ('coach' as const) : ('wagon' as const),
    model: c.model,
    load: 0,
    capacity: c.capacity,
    cargo: 'Leer',
    condition: 100,
    mileage: 0,
    fuel: 0,
    water: 0,
    sand: 0,
    power: 0,
    tractiveEffort: 0,
    maxSpeed: c.maxSpeed,
    operatingHours: 0,
    maintenanceInterval: 500,
    maintained: { hours: 0, mileage: 0 },
    ...costFields(c.model, c.group === 'Person' ? 'coach' : 'wagon'),
  };
}

export function wagonVehicle(
  c: WagonClass,
  who: WagonIdentity,
  variant: VehicleVariant = {
    ...standardVariant,
    brakeCab: c.cab === 'always',
  },
): Vehicle {
  const regional = c.key === 'g' && a2Variant(who.administration);
  if (
    (regional && variant.brakeCab) ||
    !allowedVariant(wagonVariantOptions(c), variant)
  )
    throw Error(`Variante für ${c.mark} nicht zulässig.`);
  return {
    ...wagonBase(c),
    ...wagonSpec(c.model, variant.brakeCab),
    ...(regional && { weight: regional.weight, maxSpeed: regional.maxSpeed }),
    livery: variant.livery,
    weathering: variant.weathering,
    id: who.id,
    number: who.number,
    owner: who.owner,
    administration: who.administration ?? c.suppliers[0],
    destination: null,
    orderId: null,
    facing: initialWagonFacing(who.id),
  };
}

export const loadKind = (c: WagonClass) =>
  c.goods?.length ? ('wagon' as const) : wagonBase(c).kind;
