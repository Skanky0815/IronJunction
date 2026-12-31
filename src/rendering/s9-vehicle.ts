import { XVIIIH } from '../shared/xviiih-geometry';
import { BAY55 } from '../shared/bay55-geometry';
import { G34H } from '../shared/g34h-geometry';
import { P35N } from '../shared/p35n-geometry';
import { S36 } from '../shared/s36-geometry';
import { Graphics } from './scene';
import type { Point, Vehicle } from '../shared/types';
import { S9_FRONT, S9_JOINT, S9_TENDER_FRONT } from '../shared/s9-geometry';
import { g10Direction } from './g10-vehicle-layout';
import { point, project, transform } from './modular/assembly';
import { s9DisplayOffset } from './s9-model';
import { VEHICLE_SELECTION_COLOR } from './vehicle-selection';
type Geometry =
  typeof XVIIIH | typeof BAY55 | typeof G34H | typeof P35N | typeof S36;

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
  bayern?: Geometry,
) {
  const offset = bayern
    ? -(part === 'engine' ? bayern.engineCenter : bayern.tenderCenter)
    : s9DisplayOffset(part);
  const [rear, front] = bayern
    ? part === 'engine'
      ? [bayern.joint, bayern.half]
      : [-bayern.half, bayern.tenderFront]
    : ends(part);
  return [
    [rear - margin, -1.55 - margin],
    [front + margin, -1.55 - margin],
    [front + margin, 1.55 + margin],
    [rear - margin, 1.55 + margin],
  ].map(([x, y]) =>
    project(transform(point(x + offset, y, z), point(), angle)),
  );
}

function containsPart(
  part: S9PartId,
  pose: Point & { angle: number },
  p: Point,
  padding: number,
  bayern?: Geometry,
) {
  const angle = g10Direction(pose.angle),
    local = [0, bayern ? bayern.chimney.z : 4.53].flatMap((z) =>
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

export function s9Selection(angle: number, part: S9PartId, bayern?: Geometry) {
  const marker = new Graphics()
    .poly(
      corners(angle, part, 0.1, 0, bayern).flatMap((c) => [c.x, c.y]),
      true,
    )
    .stroke({ color: VEHICLE_SELECTION_COLOR, width: 0.3 });
  marker.label = bayern ? 's36-selection' : 's9-selection';
  return marker;
}

export const s36Selection = (
  angle: number,
  part: S9PartId,
  geometry: Geometry = S36,
) => s9Selection(angle, part, geometry);
type Hit = (
  part: S9PartId,
  pose: Point & { angle: number },
  p: Point,
  padding: number,
) => boolean;
export const containsS9Part: Hit = containsPart;
export const containsS36Part: Hit = (part, pose, p, padding) =>
  containsPart(part, pose, p, padding, S36);
export const containsXviiihPart: Hit = (part, pose, p, padding) =>
  containsPart(part, pose, p, padding, XVIIIH);
export const containsBay55Part: Hit = (part, pose, p, padding) =>
  containsPart(part, pose, p, padding, BAY55);
export const containsG34hPart: Hit = (part, pose, p, padding) =>
  containsPart(part, pose, p, padding, G34H);
export const containsP35nPart: Hit = (part, pose, p, padding) =>
  containsPart(part, pose, p, padding, P35N);
