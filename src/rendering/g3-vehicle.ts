import { G10L } from '../shared/g10l-geometry';
import { g10lDisplayOffset } from './g10l-model';
import { Graphics } from './scene';
import type { Point, Vehicle } from '../shared/types';
import { G3_FRONT, G3_JOINT, G3_TENDER_FRONT } from '../shared/g3-geometry';
import { g10Direction } from './g10-vehicle-layout';
import { point, project, transform } from './modular/assembly';
import { g3DisplayOffset } from './g3-model';
import { VEHICLE_SELECTION_COLOR } from './vehicle-selection';

export type G3PartId = 'engine' | 'tender';

export const isG3Vehicle = (v: Pick<Vehicle, 'kind' | 'model'>) =>
  v.kind === 'locomotive' && v.model === 'Preußische G 3';

const ends = (part: G3PartId) =>
  part === 'engine' ? [G3_JOINT, G3_FRONT] : [-G3_FRONT, G3_TENDER_FRONT];

function corners(
  angle: number,
  part: G3PartId,
  margin: number,
  z = 0,
  g10l = false,
) {
  const [rear, front] = !g10l
    ? ends(part)
    : part === 'engine'
      ? [G10L.joint, G10L.length / 2]
      : [-G10L.length / 2, G10L.joint];
  const offset = g10l ? g10lDisplayOffset(part) : g3DisplayOffset(part);
  const half = (g10l ? (part === 'engine' ? 1.57 : 1.51) : 1.48) + margin;
  return [
    [rear - margin, -half],
    [front + margin, -half],
    [front + margin, half],
    [rear - margin, half],
  ].map(([x, y]) =>
    project(transform(point(x + offset, y, z), point(), angle)),
  );
}

export function containsG3Part(
  part: G3PartId,
  pose: Point & { angle: number },
  p: Point,
  padding: number,
  g10l = false,
) {
  const angle = g10Direction(pose.angle),
    local = [0, g10l ? (part === 'engine' ? 4.16 : 3.3) : 4.52].flatMap((z) =>
      corners(angle, part, 0, z, g10l),
    ),
    xs = local.map((c) => c.x),
    ys = local.map((c) => c.y);
  return (
    p.x >= pose.x + Math.min(...xs) - padding &&
    p.x <= pose.x + Math.max(...xs) + padding &&
    p.y >= pose.y + Math.min(...ys) - padding &&
    p.y <= pose.y + Math.max(...ys) + padding
  );
}

export function g3Selection(angle: number, part: G3PartId, g10l = false) {
  const marker = new Graphics()
    .poly(
      corners(angle, part, 0.1, 0, g10l).flatMap((c) => [c.x, c.y]),
      true,
    )
    .stroke({ color: VEHICLE_SELECTION_COLOR, width: 0.3 });
  marker.label = g10l ? 'g10l-selection' : 'g3-selection';
  return marker;
}
