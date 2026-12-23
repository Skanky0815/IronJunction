import { cityLayouts } from './t11-layout';
import type { Point, Vehicle } from '../shared/types';
import { point, project, transform } from './modular/assembly';
import { T11 } from './t11-spec';
import { g10Direction } from './g10-vehicle-layout';
export const isT11Vehicle = (v: Pick<Vehicle, 'model' | 'kind'>) =>
  v.kind === 'locomotive' &&
  Object.values(cityLayouts).some((l) => l.model === v.model);
export function t11VehicleBounds(angle: number, length = T11.length) {
  const corners = [-length / 2, length / 2].flatMap((x) =>
    [-(T11.stepY + 0.18), T11.stepY + 0.18].flatMap((y) =>
      [0, 4.2 + T11.boilerLift].map((z) =>
        project(transform(point(x, y, z), point(), angle)),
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
export function containsT11Vehicle(
  pose: Point & { angle: number },
  p: Point,
  padding: number,
  length = T11.length,
) {
  const b = t11VehicleBounds(g10Direction(pose.angle), length);
  return (
    p.x >= pose.x + b.left - padding &&
    p.x <= pose.x + b.right + padding &&
    p.y >= pose.y + b.top - padding &&
    p.y <= pose.y + b.bottom + padding
  );
}
