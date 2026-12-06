import { pw4VehicleVariant } from './pw4-vehicle';
import type { VehicleEntry } from './vehicle-catalog';
import { MODULAR_ANCHORS } from './vehicle-catalog-anchors';
import { containsCompartmentCoach } from './compartment-coach-vehicle';
import { placedPw4 } from './pw4-model';
import { PW4 } from './pw4-spec';
export const PW4_ENTRY: VehicleEntry = {
  parts: (v) => placedPw4(pw4VehicleVariant(v)!),
  anchors: MODULAR_ANCHORS,
  contains: (_v, pose, p, padding) =>
    containsCompartmentCoach(pose, p, padding, PW4.length, 4.2),
};
