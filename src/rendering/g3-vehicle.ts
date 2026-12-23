import { engineExtension } from '../shared/g12-geometry';
import { g12 } from './g12-spec';
import { g12DisplayOffset } from './g12-model';
import { S1 } from '../shared/s1-geometry';
import { s1DisplayOffset } from './s1-model';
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

type Model = 's1' | 'g3' | 'g10l' | 'g12';
const extents = {
  s1: {
    front: S1.half,
    joint: S1.joint,
    tender: S1.tenderFront,
    offset: s1DisplayOffset,
    half: [1.47, 1.52],
    height: [S1.chimney.z, S1.water.z + 0.035],
  },
  g3: {
    front: G3_FRONT,
    joint: G3_JOINT,
    tender: G3_TENDER_FRONT,
    offset: g3DisplayOffset,
    half: [1.48, 1.48],
    height: [4.52, 4.52],
  },
  g10l: {
    front: G10L.length / 2,
    joint: G10L.joint,
    tender: G10L.joint,
    offset: g10lDisplayOffset,
    half: [1.57, 1.51],
    height: [4.16, 3.3],
  },
  g12: {
    front: g12.length / 2,
    joint: g12.joint,
    tender: g12.joint,
    offset: g12DisplayOffset,
    half: [1.57, 1.51],
    height: [4.55, 3.62],
  },
};
function corners(
  angle: number,
  part: G3PartId,
  margin: number,
  z: number,
  model: Model,
  extra: number,
) {
  const g = extents[model],
    engine = part === 'engine';
  const extension = model === 'g12' ? engineExtension(extra) : 0;
  const t = (extra - extension) / 2;
  const [rear, front] = engine
    ? [g.joint - extension / 2, g.front + extension / 2]
    : [-g.front - t, g.tender + t];
  const offset = g.offset(part),
    half = g.half[engine ? 0 : 1] + margin;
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
  model: Model = 'g3',
  extra = 0,
) {
  const angle = g10Direction(pose.angle),
    local = [0, extents[model].height[part === 'engine' ? 0 : 1]].flatMap((z) =>
      corners(angle, part, 0, z, model, extra),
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

export function g3Selection(
  angle: number,
  part: G3PartId,
  model: Model = 'g3',
  extra = 0,
) {
  const marker = new Graphics()
    .poly(
      corners(angle, part, 0.1, 0, model, extra).flatMap((c) => [c.x, c.y]),
      true,
    )
    .stroke({ color: VEHICLE_SELECTION_COLOR, width: 0.3 });
  marker.label = model + '-selection';
  return marker;
}
