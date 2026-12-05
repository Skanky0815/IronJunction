import type { Point, Vehicle, GameState } from '../shared/types';
import type { G81Variant } from './g81-model';
import { g81DisplayOffset } from './g81-model';
import { point, project, transform } from './modular/assembly';
import { g10Direction } from './g10-vehicle-layout';
import { vehiclePartPoses } from '../simulation/vehicle-part-poses';
export const isG81Vehicle = (v: Pick<Vehicle, 'kind' | 'model'>) =>
  v.kind === 'locomotive' && v.model === 'Preußische G 8.1';
export function g81VehicleBounds(angle: number, variant: G81Variant = 'model') {
  const ends =
    variant === 'engine'
      ? [-3.05, 9.145]
      : variant === 'tender'
        ? [-9.145, -2.63]
        : [-9.145, 9.145];
  const corners = ends.flatMap((x) =>
    [-1.55, 1.55].flatMap((y) =>
      [0, 4.055].map((z) =>
        project(
          transform(point(x + g81DisplayOffset(variant), y, z), point(), angle),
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
export function containsG81Part(
  part: 'engine' | 'tender',
  pose: Point & { angle: number },
  p: Point,
  padding: number,
) {
  const b = g81VehicleBounds(g10Direction(pose.angle), part);
  return (
    p.x >= pose.x + b.left - padding &&
    p.x <= pose.x + b.right + padding &&
    p.y >= pose.y + b.top - padding &&
    p.y <= pose.y + b.bottom + padding
  );
}
export function g81CouplerPoint(
  s: GameState,
  v: Vehicle,
  towardsHead: boolean,
) {
  const end = (towardsHead ? 1 : -1) * v.facing;
  const part = vehiclePartPoses(s, v.id).find(
    (p) => p.partId === (end > 0 ? 'engine' : 'tender'),
  );
  if (!part) return null;
  const p = transform(
      point(end * 8.955 - part.center, 0, 1.04),
      point(),
      part.angle,
    ),
    q = project(p);
  return { x: part.x + q.x, y: part.y + q.y };
}
