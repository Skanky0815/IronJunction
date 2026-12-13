import { attachWorkshop, fixedBoilerPart } from './workshop-animation';
import { isT11MovingPart } from './t11-moving-parts';
import { gpuActive } from './gpu/gpu-routing';
import { addLocoPlates } from './loco-plate-lettering';
import type { Plaque } from './loco-plate-lettering';
import { attachT11Animation } from './t11-animation';
import { t3WheelPlanes } from './t3-wheel-planes';
import { Container } from 'pixi.js';
import type { MaterialPalette } from './coal-materials';
import { coachLayer } from './compartment-coach-paint';
import { T11 } from './t11-spec';
import { placedT11Parts } from './t11-model';

export function createT11(
  materials: MaterialPalette,
  angle = 0,
  side = false,
  chassis = false,
  number = 'T 11 · 7510',
) {
  const object = new Container({ label: 'vehicle:t11:modular-draft' }),
    parts = placedT11Parts(angle, chassis);
  const gpu = gpuActive() && !side;
  const body = coachLayer(
    gpu
      ? parts.filter((p) => fixedBoilerPart(p) && !isT11MovingPart(p))
      : parts,
    { ...materials, locomotivePaint: materials.iron },
    side,
    t3WheelPlanes(parts),
  );
  object.addChild(body);
  if (gpu) attachWorkshop(object, parts, materials);
  attachT11Animation(object, body, parts, materials, angle, side, chassis);
  if (!chassis) addLocoPlates(object, T11_PLAQUES, number, { angle, side });
  return object;
}

export const T11_PLAQUES: Plaque[] = [
  ['front', -0.6, 1.3, 2.1],
  ['emblem', T11.cabFront - 0.52, 1.3, 2.2],
  ['cab', T11.cabFront - 0.52, 1.3, 1.8],
];
