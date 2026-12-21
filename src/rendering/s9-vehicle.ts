import { S36, s36Offset } from '../shared/s36-geometry';
import { Graphics } from './scene';
import type { Point, Vehicle } from '../shared/types';
import { S9_FRONT, S9_JOINT, S9_TENDER_FRONT } from '../shared/s9-geometry';
import { g10Direction } from './g10-vehicle-layout';
import { point, project, transform } from './modular/assembly';
import { s9DisplayOffset } from './s9-model';
import { VEHICLE_SELECTION_COLOR } from './vehicle-selection';

export type S9PartId = 'engine' | 'tender';

export const isS9Vehicle = (v: Pick<Vehicle, 'kind' | 'model'>) =>
  v.kind === 'locomotive' && v.model === 'Preußische S 9';

const ends = (part: S9PartId) =>
  part === 'engine' ? [S9_JOINT, S9_FRONT] : [-S9_FRONT, S9_TENDER_FRONT];

function corners(
  angle: number,
  part: S9PartId,
  margin: number,
  z = 0,
  bayern = false,
) {
  const [rear, front] = bayern
    ? part === 'engine'
      ? [S36.joint, S36.half]
      : [-S36.half, S36.tenderFront]
    : ends(part);
  return [
    [rear - margin, -1.55 - margin],
    [front + margin, -1.55 - margin],
    [front + margin, 1.55 + margin],
    [rear - margin, 1.55 + margin],
  ].map(([x, y]) =>
    project(
      transform(
        point(x + (bayern ? s36Offset(part) : s9DisplayOffset(part)), y, z),
        point(),
        angle,
      ),
    ),
  );
}

function containsPart(
  part: S9PartId,
  pose: Point & { angle: number },
  p: Point,
  padding: number,
  bayern = false,
) {
  const angle = g10Direction(pose.angle),
    local = [0, bayern ? 4.515 : 4.53].flatMap((z) =>
      corners(angle, part, 0, z, bayern),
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

export function s9Selection(angle: number, part: S9PartId, bayern = false) {
  const marker = new Graphics()
    .poly(
      corners(angle, part, 0.1, 0, bayern).flatMap((c) => [c.x, c.y]),
      true,
    )
    .stroke({ color: VEHICLE_SELECTION_COLOR, width: 0.3 });
  marker.label = bayern ? 's36-selection' : 's9-selection';
  return marker;
}

export const s36Selection = (angle: number, part: S9PartId) =>
  s9Selection(angle, part, true);
type Hit = (
  part: S9PartId,
  pose: Point & { angle: number },
  p: Point,
  padding: number,
) => boolean;
export const containsS9Part: Hit = containsPart;
export const containsS36Part: Hit = (part, pose, p, padding) =>
  containsPart(part, pose, p, padding, true);
