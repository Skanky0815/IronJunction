import { createWorldT3 } from './world-view-t3';
import { isT3Vehicle } from './t3-vehicle';
import { createWorldPw3 } from './world-view-pw3';
import { isPw3Vehicle } from './pw3-vehicle';
import { createWorldCompartmentCoaches } from './world-view-compartment-coach';
import { isCompartmentCoach } from './compartment-coach-vehicle';
import { createWorldG10 } from './world-view-g10';
import { createWorldOmk } from './world-view-omk';
import { isOmkVehicle } from './omk-vehicle-layout';
import type { MaterialPalette } from './coal-materials';

export function createWorldWagons(materials: MaterialPalette) {
  const g10 = createWorldG10(materials),
    omk = createWorldOmk(materials),
    coach = createWorldCompartmentCoaches(materials),
    pw3 = createWorldPw3(materials),
    t3 = createWorldT3(materials);
  return {
    place: ((pool, v, selected, pose) =>
      (isT3Vehicle(v)
        ? t3
        : isPw3Vehicle(v)
          ? pw3
          : isCompartmentCoach(v)
            ? coach
            : isOmkVehicle(v)
              ? omk
              : g10
      ).place(pool, v, selected, pose)) as typeof g10.place,
    update: ((s, seconds) => {
      const covered = g10.update(s, seconds),
        open = omk.update(s),
        baggage = pw3.update(s, seconds),
        locomotive = t3.update(s),
        passenger = coach.update(s);
      return covered || open || baggage || locomotive || passenger;
    }) as typeof g10.update,
  };
}
