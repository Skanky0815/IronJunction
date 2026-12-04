import { createWorldCompartmentCoaches } from './world-view-compartment-coach';
import { isCompartmentCoach } from './compartment-coach-vehicle';
import { createWorldG10 } from './world-view-g10';
import { createWorldOmk } from './world-view-omk';
import { isOmkVehicle } from './omk-vehicle-layout';
import type { MaterialPalette } from './coal-materials';

export function createWorldWagons(materials: MaterialPalette) {
  const g10 = createWorldG10(materials),
    omk = createWorldOmk(materials),
    coach = createWorldCompartmentCoaches(materials);
  return {
    place: ((pool, v, selected, pose) =>
      (isCompartmentCoach(v) ? coach : isOmkVehicle(v) ? omk : g10).place(
        pool,
        v,
        selected,
        pose,
      )) as typeof g10.place,
    update: ((s, seconds) => {
      const covered = g10.update(s, seconds),
        open = omk.update(s);
      return covered || open;
    }) as typeof g10.update,
  };
}
