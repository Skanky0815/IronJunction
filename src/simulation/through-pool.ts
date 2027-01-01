import { privateCar } from './private-wagons';
import type { Vehicle } from '../shared/types';
import {
  brakeEquipment,
  freightBrakeReport,
  type FreightBrakeRule,
} from './freight-brakes';
import type { ThroughTrain } from '../levels/network/through-trains';
import { throughVehicles, type Car } from './through-fleet';
import { tailViolation } from './transfer-formation-rules';
import { variantHash } from './vehicle-variants';
import { wagonClasses, type WagonClass } from './wagon-classes';

const carries = (c: WagonClass, cargo: string) =>
  c.loads.includes(cargo) || !!c.goods?.some((g) => g.commodity === cargo);
const pick = <T>(items: T[], roll: number) =>
  items[Math.min(items.length - 1, Math.floor(roll * items.length))];

function variantCar(
  pool: NonNullable<ThroughTrain['pool']>,
  car: Car,
  braked: boolean,
  key: string,
  seed: number,
): Car {
  const family = pool.families[car.mark];
  const roll = (salt: string) => variantHash(key, seed, salt);
  if (!family || roll('keep') < pool.keep) return car;
  const classes = family.classes
    .map((k) => wagonClasses.find((c) => c.key === k)!)
    .filter((c) => !braked || c.cab !== 'none');
  const c = pick(classes, roll('class'));
  const cargo = pick(
    family.cargo.filter((x) => carries(c, x)),
    roll('cargo'),
  );
  if (!cargo) return car;
  return {
    mark: c.mark,
    key: c.key,
    cargo,
    load: Math.round(c.capacity * (0.7 + 0.3 * roll('load'))),
    brakeCab:
      c.cab === 'optional' ? braked || roll('cab') < 0.5 : c.cab === 'always',
  };
}

const wagonsOf = (train: ThroughTrain, cars: Car[]) =>
  Object.values(throughVehicles(train, cars));
const lengthOf = (vehicles: Vehicle[]) =>
  vehicles.reduce((sum, v) => sum + v.length, 0);

function brakeable(vehicles: Vehicle[], rule: FreightBrakeRule) {
  const all = vehicles
    .filter((v) => brakeEquipment(v).handWeight > 0)
    .map((v) => v.id);
  return (
    freightBrakeReport(vehicles, rule).safe &&
    !tailViolation(vehicles, all, rule.gradientPermille, rule.speedKmh).length
  );
}

const handOf = (v: Vehicle) => brakeEquipment(v).handWeight;

function worstChange(base: Vehicle[], wagons: Vehicle[], tooLong: boolean) {
  const changed = wagons.flatMap((v, i) => (v === base[i] ? [] : [i]));
  const cost = (i: number) =>
    tooLong
      ? wagons[i].length - base[i].length
      : handOf(base[i]) -
        handOf(wagons[i]) +
        (wagons[i].weight + wagons[i].load - base[i].weight - base[i].load) /
          100;
  return changed.reduce((a, b) => (cost(b) > cost(a) ? b : a), changed[0]);
}

function coalCars(
  train: ThroughTrain,
  cars: Car[],
  seed: number,
  visit: number,
) {
  const { coal } = train.pool!;
  const short = wagonClasses.find((c) => c.key === coal.key)!;
  return cars.map((car, i) => {
    if (
      car.cargo !== coal.cargo ||
      variantHash(`dg-${visit}-${i}`, seed, 'coal') >= coal.share
    )
      return car;
    return {
      ...car,
      key: short.key,
      mark: short.mark,
      load: Math.min(car.load, short.capacity),
      brakeCab: car.mark === coal.brakeMark || !!car.brakeCab,
    };
  });
}

export function goodsCars(
  train: ThroughTrain,
  seed: number,
  visit: number,
  rule: FreightBrakeRule,
  locomotive: Vehicle,
  tanks = true,
  coal = true,
  historical = true,
) {
  if (!train.pool) return train.cars;
  let cars = mixedCars(train, seed, visit, rule, locomotive);
  if (!Number.isInteger(visit) || visit < 1) return cars;
  if (coal) {
    const short = coalCars(train, cars, seed, visit);
    if (
      short.some((c, i) => c !== cars[i]) &&
      brakeable([locomotive, ...wagonsOf(train, short)], rule)
    )
      cars = short;
  }
  return tanks
    ? tankCars(train, cars, seed, visit, rule, locomotive, historical)
    : cars;
}

function tankCars(
  train: ThroughTrain,
  cars: Car[],
  seed: number,
  visit: number,
  rule: FreightBrakeRule,
  locomotive: Vehicle,
  historical: boolean,
) {
  const mixed = tankVariants(train, cars, seed, visit);
  const slot = mixed.findIndex(
    (c) => c.key === train.pool!.tank.key && c.cargo === 'Spiritus',
  );
  if (
    historical &&
    slot >= 0 &&
    variantHash('dg-' + visit, seed, 'private') < 0.7
  )
    mixed[slot] = privateCar(variantHash('dg-' + visit, seed, 'owner'));
  if (mixed.every((car, i) => car === cars[i])) return cars;
  const wagons = wagonsOf(train, mixed);
  return lengthOf(wagons) <= lengthOf(wagonsOf(train, cars)) + 1e-6 &&
    brakeable([locomotive, ...wagons], rule)
    ? mixed
    : cars;
}

function mixedCars(
  train: ThroughTrain,
  seed: number,
  visit: number,
  rule: FreightBrakeRule,
  locomotive: Vehicle,
) {
  const base = train.cars;
  if (!Number.isInteger(visit) || visit < 1) return base;
  const baseWagons = wagonsOf(train, base);
  const cars = variants(train, baseWagons, visit, seed);
  const variant = wagonsOf(train, cars);
  const wagons = cars.map((car, i) =>
    car === base[i] ? baseWagons[i] : variant[i],
  );
  const limit = lengthOf(baseWagons) + 1e-6;
  for (;;) {
    const tooLong = lengthOf(wagons) > limit;
    if (!tooLong && brakeable([locomotive, ...wagons], rule))
      return cars.map((car, i) =>
        wagons[i] === baseWagons[i] ? base[i] : car,
      );
    const i = worstChange(baseWagons, wagons, tooLong);
    if (i === undefined) return base;
    wagons[i] = baseWagons[i];
  }
}

function tankVariants(
  train: ThroughTrain,
  cars: Car[],
  seed: number,
  visit: number,
) {
  const tank = train.pool!.tank;
  return cars.map((car, i) => {
    const key = `dg-${visit}-${i}`;
    if (
      car.mark !== tank.replace ||
      car.brakeCab ||
      variantHash(key, seed, 'tank') >= tank.share
    )
      return car;
    const cargo = pick(tank.loads, variantHash(key, seed, 'liquid'));
    return {
      mark: tank.mark,
      key: tank.key,
      cargo,
      load: tank.load,
      brakeCab: false,
    };
  });
}

function variants(
  train: ThroughTrain,
  baseWagons: Vehicle[],
  visit: number,
  seed: number,
) {
  return train.cars.map((car, i) =>
    i === 0
      ? car
      : variantCar(
          train.pool!,
          car,
          handOf(baseWagons[i]) > 0,
          `dg-${visit}-${i}`,
          seed,
        ),
  );
}
