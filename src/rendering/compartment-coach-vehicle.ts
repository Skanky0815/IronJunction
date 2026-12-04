import type { Point, Vehicle } from '../shared/types';
import { wagonClass } from '../simulation/wagon-classes';
import { point, project, transform } from './modular/assembly';
import { wagonDepthY, WAGON_ART_DEPTH } from './wagon-depth-layout';
import { COACH_LIVERIES } from './compartment-coach-spec';
import type { CoachLivery } from './compartment-coach-spec';

export function coachVehicleLivery(v: Pick<Vehicle, 'model'>): CoachLivery {
  return (wagonClass(v.model)?.key ?? 'c3') as CoachLivery;
}
export function isCompartmentCoach(v: Pick<Vehicle, 'model' | 'kind'>) {
  const key = wagonClass(v.model)?.key;
  return v.kind === 'coach' && key !== undefined && key in COACH_LIVERIES;
}
export function coachVehicleBounds(angle: number, length = 12, height = 4.19) {
  const corners = [-length / 2, length / 2].flatMap((x) =>
    [-1.7, 1.7].flatMap((y) =>
      [0, height].map((z) =>
        project(
          transform(
            point(x, wagonDepthY(y, WAGON_ART_DEPTH), z),
            point(),
            angle,
          ),
        ),
      ),
    ),
  );
  return {
    left: Math.min(...corners.map((p) => p.x)),
    right: Math.max(...corners.map((p) => p.x)),
    top: Math.min(...corners.map((p) => p.y)),
    bottom: Math.max(...corners.map((p) => p.y)),
  };
}
export function containsCompartmentCoach(
  pose: Point & { angle: number },
  p: Point,
  padding: number,
  length = 12,
  height = 4.19,
) {
  const b = coachVehicleBounds(pose.angle, length, height);
  return (
    p.x >= pose.x + b.left - padding &&
    p.x <= pose.x + b.right + padding &&
    p.y >= pose.y + b.top - padding &&
    p.y <= pose.y + b.bottom + padding
  );
}
