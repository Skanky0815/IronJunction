import {
  badenCars,
  baden99Keys,
  badenWideKeys,
  badenFourKeys,
  badenCiKeys,
  baden90Keys,
  badenFirst,
  badenKeys,
  baden11,
  type BadenKey,
} from '../shared/baden-local';
import { VIC } from '../shared/vic-geometry';
import { locomotiveClass } from '../simulation/locomotive-classes';
import { locomotiveVehicle } from '../simulation/locomotive-vehicle';
import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';

function badenVehicle(id: BadenKey) {
  const c = badenCars[id];
  const base = wagonClasses.find((w) => w.key === id)!;
  const v = wagonVehicle(base, {
    id,
    number: c.name + ' ' + c.number,
    owner: 'Bad.St.B.',
    administration: 'baden',
  });
  return { ...v, kind: 'coach' as const };
}
export function cidTrain() {
  return [badenEngine(), badenVehicle('badCid87'), badenVehicle('badCi92')];
}
export function baden99Train() {
  return [badenEngine(), ...baden99Keys.map(badenVehicle)];
}
export function wideBadenTrain() {
  return [badenEngine(), ...badenWideKeys.map(badenVehicle)];
}
export function badenFourTrain() {
  return [badenEngine(), ...badenFourKeys.map(badenVehicle)];
}
export function badenCiTrain() {
  return [badenEngine(), ...badenCiKeys.map(badenVehicle)];
}
export function olderBadenTrain() {
  return [badenEngine(), ...baden90Keys.map(badenVehicle)];
}
export function badenEngine() {
  return locomotiveVehicle(locomotiveClass(VIC.model)!, 'vic', VIC.serial);
}
export function badenTrain(series11 = false) {
  return [
    badenEngine(),
    ...badenKeys
      .filter((key) => Object.hasOwn(series11 ? baden11 : badenFirst, key))
      .map(badenVehicle),
  ];
}
