import type { Point } from '../shared/types';
import {
  coachVehicleBounds,
  containsCompartmentCoach,
} from './compartment-coach-vehicle';
import { PWPOST } from './pwpost-spec';
export const pwPostBounds = (angle: number, length = PWPOST.length) =>
  coachVehicleBounds(angle, length, 4.02);
export function containsPwPost(
  pose: Point & { angle: number },
  p: Point,
  padding: number,
  length = PWPOST.length,
) {
  return containsCompartmentCoach(pose, p, padding, length, 4.02);
}
