import { workshopMaterials } from './workshop-materials';
import { Container } from './scene';
import type { MaterialPalette } from './coal-materials';
import { coachLayer } from './compartment-coach-paint';
import { gpuActive } from './gpu/gpu-routing';
import { addLocoPlates } from './loco-plate-lettering';
import type { Plaque } from './loco-plate-lettering';
import { attachG3Animation } from './g3-animation';
import {
  placedS1Parts,
  placedS1MovingParts,
  isS1MovingPart,
  s1DisplayOffset,
} from './s1-model';
import { type G3Variant } from './g3-model';
import { S1 } from '../shared/s1-geometry';
import { t3WheelPlanes } from './t3-wheel-planes';

export const S1_NUMBER = 'S 1 · 501';
export const S1_PLAQUES: Plaque[] = [
  ['front', 5.974, 0.721, 2.28],
  ['emblem', -0.31, 1.355, 1.92],
  ['cab', -0.31, 1.355, 1.59],
  ['emblem', -4.1, 1.345, 1.93],
];

export function createS1(
  materials: MaterialPalette,
  angle = 0,
  side = false,
  variant: G3Variant = 'model',
  number = S1_NUMBER,
) {
  const object = new Container({ label: 'vehicle:s1:modular-draft' }),
    parts = placedS1Parts(angle, variant),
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
    placedS1MovingParts,
    isS1MovingPart,
  );
  if (variant === 'chassis') return object;
  addLocoPlates(object, plaques(variant), number, {
    ...view,
    offset: s1DisplayOffset(variant),
  });
  return object;
}

function plaques(variant: G3Variant) {
  return S1_PLAQUES.filter(([, x]) =>
    variant === 'engine'
      ? x > S1.joint
      : variant === 'tender'
        ? x < S1.joint
        : true,
  );
}

function bodyLayer(
  parts: ReturnType<typeof placedS1Parts>,
  materials: MaterialPalette,
  gpu: boolean,
  side: boolean,
) {
  return coachLayer(
    gpu ? parts.filter((p) => !isS1MovingPart(p)) : parts,
    { ...materials, locomotivePaint: materials.iron },
    side,
    t3WheelPlanes(parts),
  );
}
