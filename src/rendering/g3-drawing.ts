import { attachWorkshop, fixedBoilerPart } from './workshop-animation';
import { Container } from 'pixi.js';
import type { MaterialPalette } from './coal-materials';
import { coachLayer } from './compartment-coach-paint';
import { gpuActive } from './gpu/gpu-routing';
import { addLocoPlates } from './loco-plate-lettering';
import type { Plaque } from './loco-plate-lettering';
import { attachG3Animation, isG3MovingPart } from './g3-animation';
import { placedG3Parts, g3DisplayOffset, type G3Variant } from './g3-model';
import { G3 } from './g3-spec';
import { t3WheelPlanes } from './t3-wheel-planes';

export const G3_NUMBER = 'G 3 · 3143';
export const G3_PLAQUES: Plaque[] = [
  ['front', 5.95, 0.735, 2.03],
  ['emblem', -0.58, 1.355, 2.0],
  ['cab', -0.58, 1.355, 1.65],
  ['emblem', -4.4, 1.325, 1.85],
];

export function createG3(
  materials: MaterialPalette,
  angle = 0,
  side = false,
  variant: G3Variant = 'model',
  number = G3_NUMBER,
) {
  const object = new Container({ label: 'vehicle:g3:modular-draft' }),
    parts = placedG3Parts(angle, variant),
    gpu = gpuActive() && !side;
  const body = coachLayer(
    gpu ? parts.filter((p) => fixedBoilerPart(p) && !isG3MovingPart(p)) : parts,
    { ...materials, locomotivePaint: materials.iron },
    side,
    t3WheelPlanes(parts),
  );
  object.addChild(body);
  if (gpu) attachWorkshop(object, parts, materials);
  attachG3Animation(object, body, parts, materials, { angle, side, variant });
  if (variant === 'chassis') return object;
  addLocoPlates(object, plaques(variant), number, {
    angle,
    side,
    offset: g3DisplayOffset(variant),
  });
  return object;
}

function plaques(variant: G3Variant) {
  return G3_PLAQUES.filter(([, x]) =>
    variant === 'engine'
      ? x > G3.joint
      : variant === 'tender'
        ? x < G3.joint
        : true,
  );
}
