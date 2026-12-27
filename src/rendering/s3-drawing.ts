import { workshopMaterials } from './workshop-materials';
import { Container } from './scene';
import type { MaterialPalette } from './coal-materials';
import { coachLayer } from './compartment-coach-paint';
import { gpuActive } from './gpu/gpu-routing';
import { addLocoPlates } from './loco-plate-lettering';
import type { Plaque } from './loco-plate-lettering';
import { attachG3Animation } from './g3-animation';
import {
  placedS3Parts,
  placedS51Parts,
  placedS52Parts,
  placedS52MovingParts,
  placedS51MovingParts,
  placedS4Parts,
  placedS4MovingParts,
  placedS3MovingParts,
  isS3MovingPart,
  expressOffset,
} from './s3-model';
import { type G3Variant } from './g3-model';
import { s4NumberMount } from './s4-smokebox';
import { S3, type ExpressKey } from '../shared/s3-geometry';
import { t3WheelPlanes } from './t3-wheel-planes';

export const S3_NUMBER = 'S 3 · 233';
export const S3_PLAQUES: Plaque[] = [
  ['front', 6.1, 0.746, 2.31],
  ['emblem', -1.19, 1.362, 2.08],
  ['emblem', -5.144, 1.38, 1.86],
];

export const S4_NUMBER = 'S 4 · 52';
export const S4_PLAQUES: Plaque[] = [
  ['front', s4NumberMount.x, s4NumberMount.y, s4NumberMount.z],
  ['emblem', -1.36, 1.362, 1.99],
  ['cab', -1.36, 1.362, 1.731],
  ['emblem', -5.86, 1.38, 2.0],
];
export const S51_NUMBER = 'S 5.1 · 505';
export const S51_PLAQUES: Plaque[] = [
  ['front', 5.85, 0.716, 2.625],
  ...S4_PLAQUES.slice(1),
];
export const S52_NUMBER = 'S 5.2 · 502';
export const S52_PLAQUES: Plaque[] = [
  ['front', 6.01, 0.802, 2.52],
  ...S4_PLAQUES.slice(1),
];
const drawings = {
  s3: [placedS3Parts, placedS3MovingParts, S3_PLAQUES],
  s4: [placedS4Parts, placedS4MovingParts, S4_PLAQUES],
  s52: [placedS52Parts, placedS52MovingParts, S52_PLAQUES],
  s51: [placedS51Parts, placedS51MovingParts, S51_PLAQUES],
} as const;
export function createS51(
  materials: MaterialPalette,
  angle = 0,
  side = false,
  variant: G3Variant = 'model',
  number = S51_NUMBER,
) {
  return createS3(materials, angle, side, variant, number, 's51');
}
export function createS52(
  materials: MaterialPalette,
  angle = 0,
  side = false,
  variant: G3Variant = 'model',
  number = S52_NUMBER,
) {
  return createS3(materials, angle, side, variant, number, 's52');
}
export function createS4(
  materials: MaterialPalette,
  angle = 0,
  side = false,
  variant: G3Variant = 'model',
  number = S4_NUMBER,
) {
  return createS3(materials, angle, side, variant, number, 's4');
}
export function createS3(
  materials: MaterialPalette,
  angle = 0,
  side = false,
  variant: G3Variant = 'model',
  number = S3_NUMBER,
  family: ExpressKey = 's3',
) {
  const [placed, moving, signs] = drawings[family];
  const label = 'vehicle:' + family + ':modular';
  const object = new Container({ label }),
    parts = placed(angle, variant),
    gpu = gpuActive() && !side;
  const body = bodyLayer(parts, materials, gpu, side);
  object.addChild(body);
  const view = { angle, side, variant };
  attachG3Animation(
    object,
    body,
    parts,
    workshopMaterials(materials),
    view,
    moving,
    isS3MovingPart,
  );
  if (variant === 'chassis') return object;
  const offset = expressOffset(variant, family);
  addLocoPlates(object, plaques(variant, signs), number, { ...view, offset });
  return object;
}

function plaques(variant: G3Variant, signs: Plaque[]) {
  return signs.filter(([, x]) =>
    variant === 'engine'
      ? x > S3.joint
      : variant === 'tender'
        ? x < S3.joint
        : true,
  );
}

function bodyLayer(
  parts: ReturnType<typeof placedS3Parts>,
  materials: MaterialPalette,
  gpu: boolean,
  side: boolean,
) {
  return coachLayer(
    gpu ? parts.filter((p) => !isS3MovingPart(p)) : parts,
    { ...materials, locomotivePaint: materials.iron },
    side,
    t3WheelPlanes(parts),
  );
}
