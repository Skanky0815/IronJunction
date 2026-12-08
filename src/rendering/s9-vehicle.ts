import { Graphics } from 'pixi.js';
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

function corners(angle: number, part: S9PartId, margin: number, z = 0) {
  const [rear, front] = ends(part);
  return [
    [rear - margin, -1.55 - margin],
    [front + margin, -1.55 - margin],
    [front + margin, 1.55 + margin],
    [rear - margin, 1.55 + margin],
  ].map(([x, y]) =>
    project(transform(point(x + s9DisplayOffset(part), y, z), point(), angle)),
  );
}

export function containsS9Part(
  part: S9PartId,
  pose: Point & { angle: number },
  p: Point,
  padding: number,
) {
  const angle = g10Direction(pose.angle),
    local = [0, 4.53].flatMap((z) => corners(angle, part, 0, z)),
    xs = local.map((c) => c.x),
    ys = local.map((c) => c.y);
  return (
    p.x >= pose.x + Math.min(...xs) - padding &&
    p.x <= pose.x + Math.max(...xs) + padding &&
    p.y >= pose.y + Math.min(...ys) - padding &&
    p.y <= pose.y + Math.max(...ys) + padding
  );
}

export function s9Selection(angle: number, part: S9PartId) {
  const marker = new Graphics()
    .poly(
      corners(angle, part, 0.1).flatMap((c) => [c.x, c.y]),
      true,
    )
    .stroke({ color: VEHICLE_SELECTION_COLOR, width: 0.3 });
  marker.label = 's9-selection';
  return marker;
}
