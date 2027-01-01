import { engineExtension } from '../shared/g12-geometry';
import { g12 } from './g12-spec';
import { g12DisplayOffset } from './g12-model';
import { S1, G1, G2, G51, P1, P2, P2M, P32 } from '../shared/s1-geometry';
import {
  S3,
  S4,
  S51,
  VIIIV1,
  S2,
  S7,
  P7,
  P10,
  P6,
  XIIH2,
  P41,
  P41O,
  S52O,
  S3O,
  S52,
  P42,
  S6,
  S10,
  S102,
  S101,
} from '../shared/s3-geometry';
import { s1DisplayOffset } from './s1-model';
import { s3DisplayOffset } from './s3-model';
import { G10L } from '../shared/g10l-geometry';
import { g10lDisplayOffset } from './g10l-model';
import { Graphics } from './scene';
import type { Point, Vehicle } from '../shared/types';
import {
  isG3Model,
  G3_FRONT,
  G3_JOINT,
  G3_TENDER_FRONT,
} from '../shared/g3-geometry';
import { g10Direction } from './g10-vehicle-layout';
import { point, project, transform } from './modular/assembly';
import { g3DisplayOffset } from './g3-model';
import { VEHICLE_SELECTION_COLOR } from './vehicle-selection';

export type G3PartId = 'engine' | 'tender';

export const isG3Vehicle = (v: Pick<Vehicle, 'kind' | 'model'>) =>
  v.kind === 'locomotive' && isG3Model(v.model);

type Model =
  | 's10'
  | 's102'
  | 's101'
  | 's6'
  | 'p42'
  | 'viiiv1'
  | 's2'
  | 's7'
  | 'p7'
  | 'p10'
  | 'p6'
  | 'xiih2'
  | 'p41'
  | 'p41o'
  | 's52o'
  | 's3o'
  | 's52'
  | 's51'
  | 's4'
  | 's3'
  | 'p31'
  | 'g1'
  | 'g2'
  | 'g51'
  | 'p1'
  | 'p2'
  | 'p2m'
  | 'p32'
  | 's1'
  | 'g3'
  | 'g10l'
  | 'g12';
const singleLeadingExtent = {
  front: S1.half,
  joint: S1.joint,
  tender: S1.tenderFront,
  offset: s1DisplayOffset,
  half: [1.47, 1.52],
  height: [S1.chimney.z, S1.water.z + 0.035],
};
function tenExtent(g: typeof S10) {
  return {
    front: g.half,
    joint: g.joint,
    tender: g.tenderFront,
    offset: (part: string) =>
      part === 'engine' ? -g.engineCenter : -g.tenderCenter,
    half: [1.55, 1.52],
    height: [g.chimney.z, g.coal.z],
  };
}
const extents = {
  s1: singleLeadingExtent,
  p31: singleLeadingExtent,
  g1: {
    ...singleLeadingExtent,
    front: G1.half,
    joint: G1.joint,
    tender: G1.tenderFront,
    offset: (part: 'engine' | 'tender') => s1DisplayOffset(part, G1),
    height: [G1.chimney.z, G1.water.z + 0.035],
  },
  g2: {
    ...singleLeadingExtent,
    front: G2.half,
    joint: G2.joint,
    tender: G2.tenderFront,
    offset: (part: 'engine' | 'tender') => s1DisplayOffset(part, G2),
    height: [G2.chimney.z, G2.water.z + 0.035],
  },
  g51: {
    ...singleLeadingExtent,
    front: G51.half,
    joint: G51.joint,
    tender: G51.tenderFront,
    offset: (part: 'engine' | 'tender') => s1DisplayOffset(part, G51),
    height: [G51.chimney.z, G51.water.z + 0.035],
  },
  p1: {
    ...singleLeadingExtent,
    front: P1.half,
    joint: P1.joint,
    tender: P1.tenderFront,
    offset: (part: 'engine' | 'tender') => s1DisplayOffset(part, P1),
    height: [P1.chimney.z, P1.water.z + 0.035],
  },
  p2: {
    ...singleLeadingExtent,
    front: P2.half,
    joint: P2.joint,
    tender: P2.tenderFront,
    offset: (part: 'engine' | 'tender') => s1DisplayOffset(part, P2),
    height: [P2.chimney.z, P2.water.z + 0.035],
  },
  p2m: {
    ...singleLeadingExtent,
    front: P2M.half,
    joint: P2M.joint,
    tender: P2M.tenderFront,
    offset: (part: 'engine' | 'tender') => s1DisplayOffset(part, P2M),
    height: [P2M.chimney.z, P2M.water.z + 0.035],
  },
  p32: {
    ...singleLeadingExtent,
    front: P32.half,
    joint: P32.joint,
    tender: P32.tenderFront,
    offset: (part: 'engine' | 'tender') => s1DisplayOffset(part, P32),
    height: [P32.chimney.z, P32.water.z + 0.035],
  },
  p42: {
    front: P42.half,
    joint: P42.joint,
    tender: P42.tenderFront,
    offset: (part: string) =>
      part === 'engine' ? -P42.engineCenter : -P42.tenderCenter,
    half: [1.55, 1.52],
    height: [P42.chimney.z, P42.water.z + 0.035],
  },
  viiiv1: {
    front: VIIIV1.half,
    joint: VIIIV1.joint,
    tender: VIIIV1.tenderFront,
    offset: (part: string) =>
      part === 'engine' ? -VIIIV1.engineCenter : -VIIIV1.tenderCenter,
    half: [1.55, 1.52],
    height: [VIIIV1.chimney.z, VIIIV1.coal.z],
  },
  s2: {
    front: S2.half,
    joint: S2.joint,
    tender: S2.tenderFront,
    offset: (part: string) =>
      part === 'engine' ? -S2.engineCenter : -S2.tenderCenter,
    half: [1.55, 1.52],
    height: [S2.chimney.z, S2.coal.z],
  },
  s7: {
    front: S7.half,
    joint: S7.joint,
    tender: S7.tenderFront,
    offset: (part: string) =>
      part === 'engine' ? -S7.engineCenter : -S7.tenderCenter,
    half: [1.55, 1.52],
    height: [S7.chimney.z, S7.coal.z],
  },
  p7: {
    front: P7.half,
    joint: P7.joint,
    tender: P7.tenderFront,
    offset: (part: string) =>
      part === 'engine' ? -P7.engineCenter : -P7.tenderCenter,
    half: [1.55, 1.52],
    height: [P7.chimney.z, P7.coal.z],
  },
  p10: {
    front: P10.half,
    joint: P10.joint,
    tender: P10.tenderFront,
    offset: (part: string) =>
      part === 'engine' ? -P10.engineCenter : -P10.tenderCenter,
    half: [1.55, 1.52],
    height: [P10.chimney.z, P10.coal.z],
  },
  p6: {
    front: P6.half,
    joint: P6.joint,
    tender: P6.tenderFront,
    offset: (part: string) =>
      part === 'engine' ? -P6.engineCenter : -P6.tenderCenter,
    half: [1.55, 1.52],
    height: [P6.chimney.z, P6.coal.z],
  },
  xiih2: {
    front: XIIH2.half,
    joint: XIIH2.joint,
    tender: XIIH2.tenderFront,
    offset: (part: string) =>
      part === 'engine' ? -XIIH2.engineCenter : -XIIH2.tenderCenter,
    half: [1.55, 1.52],
    height: [XIIH2.chimney.z, XIIH2.coal.z],
  },
  p41: {
    front: P41.half,
    joint: P41.joint,
    tender: P41.tenderFront,
    offset: (part: string) =>
      part === 'engine' ? -P41.engineCenter : -P41.tenderCenter,
    half: [1.55, 1.52],
    height: [P41.chimney.z, P41.water.z + 0.035],
  },
  p41o: {
    front: P41O.half,
    joint: P41O.joint,
    tender: P41O.tenderFront,
    offset: (part: string) =>
      part === 'engine' ? -P41O.engineCenter : -P41O.tenderCenter,
    half: [1.55, 1.52],
    height: [P41O.chimney.z, P41O.water.z + 0.035],
  },
  s52o: {
    front: S52O.half,
    joint: S52O.joint,
    tender: S52O.tenderFront,
    offset: (part: string) =>
      part === 'engine' ? -S52O.engineCenter : -S52O.tenderCenter,
    half: [1.55, 1.52],
    height: [S52O.chimney.z, S52O.water.z + 0.035],
  },
  s3o: {
    front: S3O.half,
    joint: S3O.joint,
    tender: S3O.tenderFront,
    offset: (part: string) =>
      part === 'engine' ? -S3O.engineCenter : -S3O.tenderCenter,
    half: [1.55, 1.52],
    height: [S3O.chimney.z, S3O.water.z + 0.035],
  },
  s52: {
    front: S52.half,
    joint: S52.joint,
    tender: S52.tenderFront,
    offset: (part: string) =>
      part === 'engine' ? -S52.engineCenter : -S52.tenderCenter,
    half: [1.55, 1.52],
    height: [S52.chimney.z, S52.water.z + 0.035],
  },
  s6: {
    front: S6.half,
    joint: S6.joint,
    tender: S6.tenderFront,
    offset: (part: string) =>
      part === 'engine' ? -S6.engineCenter : -S6.tenderCenter,
    half: [1.55, 1.52],
    height: [S6.chimney.z, S6.water.z + 0.035],
  },
  s10: tenExtent(S10),
  s101: tenExtent(S101),
  s102: tenExtent(S102),
  s51: {
    front: S51.half,
    joint: S51.joint,
    tender: S51.tenderFront,
    offset: (part: string) =>
      part === 'engine' ? -S51.engineCenter : -S51.tenderCenter,
    half: [1.55, 1.52],
    height: [S51.chimney.z, S51.water.z + 0.035],
  },
  s4: {
    front: S4.half,
    joint: S4.joint,
    tender: S4.tenderFront,
    offset: (part: string) =>
      part === 'engine' ? -S4.engineCenter : -S4.tenderCenter,
    half: [1.55, 1.52],
    height: [S4.chimney.z, S4.water.z + 0.035],
  },
  s3: {
    front: S3.half,
    joint: S3.joint,
    tender: S3.tenderFront,
    offset: s3DisplayOffset,
    half: [1.47, 1.52],
    height: [S3.chimney.z, S3.water.z + 0.035],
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
