import { feldNumber, beerNumber } from '../shared/beer-wagon';
import type { Vehicle } from '../shared/types';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import { feldClass, beerClass } from '../simulation/beer-class';
import { standardVariant } from '../simulation/vehicle-variants';
export function feldVehicle(): Vehicle {
  return {
    ...wagonVehicle(feldClass, {
      id: 'feld-7249',
      number: feldNumber(),
      owner: 'Feldschlößchen Dresden',
    }),
    facing: 1,
  };
}
export function beerVehicle(
  cab: boolean,
  facing: 1 | -1,
  copy = false,
): Vehicle {
  const number = String(Number(beerNumber(cab)) + Number(copy));
  const id = 'bierwagen-' + number;
  const base = wagonVehicle(
    beerClass,
    { id, number, owner: 'Testgleis', administration: 'bayern' },
    { ...standardVariant, brakeCab: cab },
  );
  return {
    ...base,
    facing,
  };
}
