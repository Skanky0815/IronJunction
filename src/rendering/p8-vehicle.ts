import { isP8 } from '../shared/p8-geometry';
import { P8_TENDER_GAP } from '../shared/p8-geometry';
import type { Point, Vehicle } from '../shared/types';
import type { P8Variant } from './p8-model';
import { p8DisplayOffset } from './p8-model';
import { point, project, transform } from './modular/assembly';
import { g10Direction } from './g10-vehicle-layout';
export const isP8Vehicle = (v: Pick<Vehicle, 'kind' | 'model'>) =>
  v.kind === 'locomotive' && isP8(v.model);
export function p8VehicleBounds(angle: number, variant: P8Variant = 'model') {
  const ends =
    variant === 'engine'
      ? [-2.35 - P8_TENDER_GAP, 9.5425]
      : variant === 'tender'
        ? [-9.2925 - P8_TENDER_GAP, -2.35 - P8_TENDER_GAP]
        : [-9.2925 - P8_TENDER_GAP, 9.5425];
  const corners = ends.flatMap((x) =>
    [-1.55, 1.55].flatMap((y) =>
      [0, 4.16].map((z) =>
        project(
          transform(point(x + p8DisplayOffset(variant), y, z), point(), angle),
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
export function containsP8Part(
  part: 'engine' | 'tender',
  pose: Point & { angle: number },
  p: Point,
  padding: number,
) {
  const b = p8VehicleBounds(g10Direction(pose.angle), part);
  return (
    p.x >= pose.x + b.left - padding &&
    p.x <= pose.x + b.right + padding &&
    p.y >= pose.y + b.top - padding &&
    p.y <= pose.y + b.bottom + padding
  );
}
