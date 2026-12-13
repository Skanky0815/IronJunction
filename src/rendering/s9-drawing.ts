import { attachWorkshop, fixedBoilerPart } from './workshop-animation';
import { Container } from 'pixi.js';
import type { MaterialPalette } from './coal-materials';
import { coachLayer } from './compartment-coach-paint';
import { gpuActive } from './gpu/gpu-routing';
import { addLocoPlates } from './loco-plate-lettering';
import type { Plaque } from './loco-plate-lettering';
import { attachS9Animation, isS9MovingPart } from './s9-animation';
import { placedS9Parts, s9DisplayOffset, type S9Variant } from './s9-model';
import { S9 } from './s9-spec';
import { t3WheelPlanes } from './t3-wheel-planes';

export const S9_NUMBER = 'S 9 · 908';
export const S9_PLAQUES: Plaque[] = [
  ['front', 8.55, 0.74, 3.1],
  ['emblem', -1.1, 1.405, 2.25],
  ['cab', -1.1, 1.405, 1.85],
  ['emblem', -6.2, 1.435, 2.2],
];

export function createS9(
  materials: MaterialPalette,
  angle = 0,
  side = false,
  variant: S9Variant = 'model',
  number = S9_NUMBER,
) {
  const object = new Container({ label: 'vehicle:s9:modular-draft' }),
    parts = placedS9Parts(angle, variant),
    gpu = gpuActive() && !side;
  const body = coachLayer(
    gpu ? parts.filter((p) => fixedBoilerPart(p) && !isS9MovingPart(p)) : parts,
    { ...materials, locomotivePaint: materials.iron },
    side,
    t3WheelPlanes(parts),
  );
  object.addChild(body);
  if (gpu) attachWorkshop(object, parts, materials);
  attachS9Animation(object, body, parts, materials, { angle, side, variant });
  if (variant === 'chassis') return object;
  addLocoPlates(object, plaques(variant), number, {
    angle,
    side,
    offset: s9DisplayOffset(variant),
  });
  return object;
}

function plaques(variant: S9Variant) {
  return S9_PLAQUES.filter(([, x]) =>
    variant === 'engine'
      ? x > S9.joint
      : variant === 'tender'
        ? x < S9.joint
        : true,
  );
}
