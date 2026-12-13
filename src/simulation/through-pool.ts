import type { Vehicle } from '../shared/types';
import {
  brakeEquipment,
  freightBrakeReport,
  type FreightBrakeRule,
} from './freight-brakes';
import { throughFleet, throughTrains, type Car } from './through-fleet';
import { tailViolation } from './transfer-formation-rules';
import { variantHash } from './vehicle-variants';
import { wagonClasses, type WagonClass } from './wagon-classes';

const OPEN = {
  classes: ['ommk', 'otmmk', 'omk'],
  cargo: ['Kohle', 'Koks', 'Schotter', 'Erz', 'Rüben'],
};
const FAMILIES: Record<string, { classes: string[]; cargo: string[] }> = {
  G: {
    classes: ['g', 'gml', 'gmlcab'],
    cargo: ['Stückgut', 'Getreide'],
  },
  Ommk: OPEN,
  Otmmk: OPEN,
  Omk: OPEN,
  'Sml (Ru)': {
    classes: ['smlru', 'smlpr', 'smlprcab'],
    cargo: ['Rundholz', 'Schnittholz'],
  },
};
const KEEP = 0.4;

const carries = (c: WagonClass, cargo: string) =>
  c.loads.includes(cargo) || !!c.goods?.some((g) => g.commodity === cargo);
const pick = <T>(items: T[], roll: number) =>
  items[Math.min(items.length - 1, Math.floor(roll * items.length))];

function variantCar(car: Car, braked: boolean, key: string, seed: number): Car {
  const family = FAMILIES[car.mark];
  const roll = (salt: string) => variantHash(key, seed, salt);
  if (!family || roll('keep') < KEEP) return car;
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

const wagonsOf = (cars: Car[]) => Object.values(throughFleet('goods', cars));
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

function coalCars(cars: Car[], seed: number, visit: number) {
  const short = wagonClasses.find((c) => c.key === 'omku')!;
  return cars.map((car, i) => {
    if (
      car.cargo !== 'Kohle' ||
      variantHash(`dg-${visit}-${i}`, seed, 'coal') >= 1 / 3
    )
      return car;
    return {
      ...car,
      key: short.key,
      mark: short.mark,
      load: Math.min(car.load, short.capacity),
      brakeCab: car.mark === 'Omk' || !!car.brakeCab,
    };
  });
}

export function goodsCars(
  seed: number,
  visit: number,
  rule: FreightBrakeRule,
  locomotive: Vehicle,
  tanks = true,
  coal = true,
) {
  let cars = mixedCars(seed, visit, rule, locomotive);
  if (!Number.isInteger(visit) || visit < 1) return cars;
  if (coal) {
    const short = coalCars(cars, seed, visit);
    if (
      short.some((c, i) => c !== cars[i]) &&
      brakeable([locomotive, ...wagonsOf(short)], rule)
    )
      cars = short;
  }
  return tanks ? tankCars(cars, seed, visit, rule, locomotive) : cars;
}

function tankCars(
  cars: Car[],
  seed: number,
  visit: number,
  rule: FreightBrakeRule,
  locomotive: Vehicle,
) {
  const mixed = cars.map((car, i) => {
    const key = `dg-${visit}-${i}`;
    if (
      car.mark !== 'G' ||
      car.brakeCab ||
      variantHash(key, seed, 'tank') >= 0.33
    )
      return car;
    const cargo = pick(
      ['Petroleum', 'Spiritus'],
      variantHash(key, seed, 'liquid'),
    );
    return { mark: 'P', key: 'kessel', cargo, load: 14, brakeCab: false };
  });
  if (mixed.every((car, i) => car === cars[i])) return cars;
  const wagons = wagonsOf(mixed);
  return lengthOf(wagons) <= lengthOf(wagonsOf(cars)) + 1e-6 &&
    brakeable([locomotive, ...wagons], rule)
    ? mixed
    : cars;
}

function mixedCars(
  seed: number,
  visit: number,
  rule: FreightBrakeRule,
  locomotive: Vehicle,
) {
  const base = throughTrains.goods.cars;
  if (!Number.isInteger(visit) || visit < 1) return base;
  const baseWagons = wagonsOf(base);
  const cars = base.map((car, i) =>
    i === 0
      ? car
      : variantCar(car, handOf(baseWagons[i]) > 0, `dg-${visit}-${i}`, seed),
  );
  const variant = wagonsOf(cars);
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
