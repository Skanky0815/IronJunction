import { schwerinModels } from '../shared/schwerin';
import { containsPw3Vehicle } from './pw3-vehicle';
import { placedPw3Parts } from './pw3-model';
import { pw4VehicleVariant } from './pw4-vehicle';
import type { VehicleEntry } from './vehicle-catalog';
import { MODULAR_ANCHORS } from './vehicle-catalog-anchors';
import { containsCompartmentCoach } from './compartment-coach-vehicle';
import { placedPw4 } from './pw4-model';

export const PW4_ENTRY: VehicleEntry = {
  parts: (v) => placedPw4(pw4VehicleVariant(v)!),
  anchors: MODULAR_ANCHORS,
  contains: (v, pose, p, padding) =>
    containsCompartmentCoach(pose, p, padding, v.length, 4.2),
};
export const PW3_ENTRY: VehicleEntry = {
  parts: (v) => placedPw3Parts(0, v.model === schwerinModels.mffepw3),
  anchors: MODULAR_ANCHORS,
  contains: (_v, pose, p, padding) => containsPw3Vehicle(pose, p, padding),
};
