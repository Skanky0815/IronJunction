import type { Point, Vehicle } from '../shared/types';
import { wagonClass } from '../simulation/wagon-classes';
import {
  coachVehicleBounds,
  containsCompartmentCoach,
} from './compartment-coach-vehicle';
import { PW3 } from './pw3-spec';

export const isPw3Vehicle = (v: Pick<Vehicle, 'model' | 'kind'>) =>
  v.kind === 'coach' &&
  ['pw3', 'mffepw3'].includes(wagonClass(v.model)?.key ?? '');
export const pw3VehicleBounds = (angle: number) =>
  coachVehicleBounds(angle, PW3.length, 4.35);
export function containsPw3Vehicle(
  pose: Point & { angle: number },
  p: Point,
  padding: number,
) {
  return containsCompartmentCoach(pose, p, padding, PW3.length, 4.35);
}
