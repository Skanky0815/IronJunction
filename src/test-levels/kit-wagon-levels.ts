import { mffeNumber } from '../simulation/wagon-classes-mffe';
import { baySheetNumber } from '../simulation/wagon-classes-bay-sheets';
import { mixedNumber } from '../shared/bay-mixed';
import { privateWagon } from '../shared/private-wagons';
import { wagonClasses, type WagonClass } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import {
  standardVariant,
  wagonVariantOptions,
} from '../simulation/vehicle-variants';
import { serviceLines, serviceLocomotive } from '../simulation/train-services';
import { falkenriedFleet } from './kit';
import type { WagonLocomotive, WagonType } from './kit-wagon-types';
import type { Vehicle } from '../shared/types';

const PASSENGER_CAPACITY = 6;

export type WagonVariant = {
  wagonClass: WagonClass;
  brakeCab: boolean;
  key: string;
  cargo: string;
};

export function wagonTypeVariants(type: WagonType): WagonVariant[] {
  return type.classes
    .flatMap((key) => {
      const wagonClass = wagonClasses.find((c) => c.key === key);
      if (!wagonClass) throw Error(`Unbekannte Wagenbauart ${key}.`);
      const options = wagonVariantOptions(wagonClass).brakeCab;
      return options.map((brakeCab) => ({
        wagonClass,
        brakeCab,
        key:
          options.length < 2
            ? key
            : `${key}-${brakeCab ? 'bremserhaus' : 'ohne'}`,
      }));
    })
    .map((v, i) => ({ ...v, cargo: type.cargo[i % type.cargo.length] }));
}

export type Placement = { facing: 1 | -1; loaded: boolean };

export function variantWagon(
  variant: WagonVariant,
  id: string,
  index: number,
  { facing, loaded }: Placement,
) {
  const tank = privateWagon(variant.wagonClass.model);
  const v = wagonVehicle(
    variant.wagonClass,
    {
      id,
      number:
        mffeNumber(variant.wagonClass.key, index + 1) ??
        baySheetNumber(variant.wagonClass.key, index + 1) ??
        mixedNumber(variant.wagonClass.key, index + 1) ??
        tank?.number ??
        `${variant.wagonClass.mark} ${90101 + index}`,
      owner: tank?.owner ?? 'Testebene',
    },
    { ...standardVariant, brakeCab: variant.brakeCab },
  );
  v.facing = facing;
  if (!loaded) return v;
  if (v.capacity <= 0) v.capacity = PASSENGER_CAPACITY;
  v.load = variant.cargo === 'Rohmilch' ? Math.min(v.capacity, 12) : v.capacity;
  v.cargo = variant.cargo;
  return v;
}

export function wagonLocomotive(
  kind: WagonLocomotive,
  id: string,
  offset: number,
): Vehicle {
  const fleet = falkenriedFleet();
  const line =
    kind === 'T 11'
      ? serviceLines.passenger
      : kind === 'P 8'
        ? serviceLines.express
        : null;
  const v: Vehicle = line
    ? serviceLocomotive(fleet, line, { ...line.locomotive, id })
    : { ...fleet['lok-01'], id, facing: 1 };
  v.number = v.number.replace(/\d+$/, (n) => String(Number(n) + offset));
  return v;
}
