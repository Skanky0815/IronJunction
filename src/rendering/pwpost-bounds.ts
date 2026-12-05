import type { Point } from '../shared/types';
import {
  coachVehicleBounds,
  containsCompartmentCoach,
} from './compartment-coach-vehicle';
import { PWPOST } from './pwpost-spec';
export const pwPostBounds = (angle: number) =>
  coachVehicleBounds(angle, PWPOST.length, 4.02);
export function containsPwPost(
  pose: Point & { angle: number },
  p: Point,
  padding: number,
) {
  return containsCompartmentCoach(pose, p, padding, PWPOST.length, 4.02);
}
