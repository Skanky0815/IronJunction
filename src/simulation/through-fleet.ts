import { isSaloon, saloons } from '../shared/three-axle-coaches';
import { privateWagon } from '../shared/private-wagons';
import { PFW_GEOMETRY } from '../shared/pfw-geometry';
import { levelStock } from '../levels/catalog';
import type { GameState } from '../shared/types';
import { finishedWagon } from './finished-vehicles';
import { standardVariant, variantHash } from './vehicle-variants';
import { dayOf } from './service-day';
import type { ThroughServiceId, Vehicle } from '../shared/types';
import { wagonClasses } from './wagon-classes';
import { wagonVehicle } from './wagon-vehicles';

import {
  previousMilitaryCars,
  throughTrains,
  type Car,
  type ThroughTrain,
} from '../levels/network/through-trains';
export { throughTrains, type Car };
export function throughPlan(
  s: GameState,
  service: ThroughServiceId,
  fleet = s.vehicles,
) {
  const plan = levelStock(s).through[service];
  if (!plan) throw Error('Keine Zugbildung für ' + service);
  if (!plan.cars.length) throw Error('Leere Zugbildung für ' + service);
  if (
    service === 'special' &&
    plan.prefix === throughTrains.special.prefix &&
    plan.cars[4]?.key === 'wl6u' &&
    fleet[plan.prefix + '-5']?.model === PFW_GEOMETRY.model
  )
    return { ...plan, cars: previousMilitaryCars };
  return plan;
}
export function throughWagonIds(t: ThroughTrain) {
  return t.cars.map((_, i) => `${t.prefix}-${i + 1}`);
}

export function throughDrafts(train: ThroughTrain, seed: number, time: number) {
  const [lead, ...rest] = throughWagonIds(train);
  const day = dayOf(time);
  if (!train.pool) return [[lead, ...rest]];
  const shuffled = Array.from({ length: train.pool.drafts }, (_, attempt) => {
    const roll = (id: string) =>
      variantHash(`dg-${day}-${attempt}-${id}`, seed, 'reihung');
    return [lead, ...rest.toSorted((a, b) => roll(a) - roll(b))];
  });
  return day === 0
    ? [[lead, ...rest], ...shuffled]
    : [...shuffled, [lead, ...rest]];
}

export function sameWagons(ids: string[], train: ThroughTrain) {
  const expected = throughWagonIds(train);
  if (!train.pool) return JSON.stringify(ids) === JSON.stringify(expected);
  return (
    ids[0] === expected[0] &&
    JSON.stringify([...ids].sort()) === JSON.stringify([...expected].sort())
  );
}

export function throughCar(t: ThroughTrain, car: Car, i: number): Vehicle {
  const c = wagonClasses.find((c) =>
    car.key ? c.key === car.key : c.mark === car.mark,
  );
  if (!c || !finishedWagon(c))
    throw Error(`Kein fertiges Modell für ${car.mark}.`);
  const tank = privateWagon(c.model);
  const v = wagonVehicle(
    c,
    {
      id: `${t.prefix}-${i + 1}`,
      number: isSaloon(c.key)
        ? saloons[c.key].number
        : (tank?.number ?? `${c.mark} ${t.serial + i + 1}`),
      owner: tank?.owner ?? t.owner,
    },
    car.brakeCab === undefined
      ? undefined
      : { ...standardVariant, brakeCab: car.brakeCab },
  );
  return {
    ...v,
    facing: car.facing ?? v.facing,
    cargo: car.cargo,
    load: car.load,
    capacity: Math.max(v.capacity, car.load),
    destination: 'Durchfahrt',
  };
}

export const throughFleet = throughVehicles;
export function throughVehicles(t: ThroughTrain, cars = t.cars) {
  return Object.fromEntries(
    cars.map((car, i) => {
      const v = throughCar(t, car, i);
      return [v.id, v];
    }),
  ) as Record<string, Vehicle>;
}
