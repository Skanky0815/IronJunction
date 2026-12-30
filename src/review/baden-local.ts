import {
  badenCars,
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
export function badenTrain(series11 = false) {
  const loco = locomotiveVehicle(
    locomotiveClass(VIC.model)!,
    'vic',
    VIC.serial,
  );
  return [
    loco,
    ...badenKeys
      .filter((key) => Object.hasOwn(baden11, key) === series11)
      .map(badenVehicle),
  ];
}
