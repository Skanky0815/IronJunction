import { regionOf } from '../shared/t3-regional';
import type { Point, Vehicle } from '../shared/types';
import { point, project, transform } from './modular/assembly';
import { T3, T3_CAB as CAB } from './t3-spec';
import { g10Direction } from './g10-vehicle-layout';
export const isT3Vehicle = (v: Pick<Vehicle, 'model' | 'kind'>) =>
  v.kind === 'locomotive' &&
  (v.model === 'Preußische T 3' || regionOf(v.model) !== undefined);
export function t3VehicleBounds(angle: number, length = T3.length) {
  const corners = [-length / 2, length / 2].flatMap((x) =>
    [-(CAB.stepY + 0.18), CAB.stepY + 0.18].flatMap((y) =>
      [0, 4.008].map((z) => project(transform(point(x, y, z), point(), angle))),
    ),
  );
  return {
    left: Math.min(...corners.map((p) => p.x)),
    right: Math.max(...corners.map((p) => p.x)),
    top: Math.min(...corners.map((p) => p.y)),
    bottom: Math.max(...corners.map((p) => p.y)),
  };
}
export function containsT3Vehicle(
  pose: Point & { angle: number },
  p: Point,
  padding: number,
  length = T3.length,
) {
  const b = t3VehicleBounds(g10Direction(pose.angle), length);
  return (
    p.x >= pose.x + b.left - padding &&
    p.x <= pose.x + b.right + padding &&
    p.y >= pose.y + b.top - padding &&
    p.y <= pose.y + b.bottom + padding
  );
}
