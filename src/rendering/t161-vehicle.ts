import type { Point } from '../shared/types';
import { point, project, transform } from './modular/assembly';
import { T161 } from './t161-gear';
import { g10Direction } from './g10-vehicle-layout';
export function t161VehicleBounds(
  angle: number,
  spec: Pick<typeof T161, 'length' | 'chimney'> = T161,
) {
  const corners = [-spec.length / 2, spec.length / 2].flatMap((x) =>
    [-1.55, 1.55].flatMap((y) =>
      [0, spec.chimney.z].map((z) =>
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
export function containsT161(
  pose: Point & { angle: number },
  p: Point,
  padding: number,
  spec: Pick<typeof T161, 'length' | 'chimney'> = T161,
) {
  const b = t161VehicleBounds(g10Direction(pose.angle), spec);
  return (
    p.x >= pose.x + b.left - padding &&
    p.x <= pose.x + b.right + padding &&
    p.y >= pose.y + b.top - padding &&
    p.y <= pose.y + b.bottom + padding
  );
}
