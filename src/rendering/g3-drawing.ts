import { g3Finish, g3Signs } from './g3-livery';
import { attachWorkshop, fixedBoilerPart } from './workshop-animation';
import { Container } from './scene';
import type { MaterialPalette } from './coal-materials';
import { coachLayer } from './compartment-coach-paint';
import { gpuActive } from './gpu/gpu-routing';
import { addLocoPlates } from './loco-plate-lettering';
import type { Plaque } from './loco-plate-lettering';
import {
  placedG3MovingParts,
  attachG3Animation,
  isG3MovingPart,
} from './g3-animation';
import { placedG3Parts, g3DisplayOffset, type G3Variant } from './g3-model';
import { G3, type G3Region } from './g3-spec';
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
  region: G3Region = 'preussen',
) {
  const object = new Container({ label: 'vehicle:g3:modular-draft' }),
    parts = g3Finish(placedG3Parts(angle, variant, undefined, region), region),
    gpu = gpuActive() && !side;
  const body = g3Layer(parts, materials, side, gpu);
  object.addChild(body);
  if (gpu) attachWorkshop(object, parts, materials);
  const view = { angle, side, variant },
    moving: typeof placedG3MovingParts = (a, m, v) =>
      g3Finish(placedG3MovingParts(a, m, v, region), region);
  attachG3Animation(object, body, parts, materials, view, moving);
  if (variant === 'chassis') return object;
  addLocoPlates(object, plaques(variant, region), number, {
    angle,
    side,
    offset: g3DisplayOffset(variant),
  });
  return object;
}

function plaques(variant: G3Variant, region: G3Region) {
  return g3Signs(G3_PLAQUES, region).filter(([, x]) =>
    variant === 'engine'
      ? x > G3.joint
      : variant === 'tender'
        ? x < G3.joint
        : true,
  );
}

export const createG3M = (
  m: MaterialPalette,
  a = 0,
  s = false,
  v: G3Variant = 'model',
  n = 'G 3 · 350',
) => createG3(m, a, s, v, n, 'mecklenburg');
export const createG3El = (
  m: MaterialPalette,
  a = 0,
  s = false,
  v: G3Variant = 'model',
  n = 'G 3 · 1212',
) => createG3(m, a, s, v, n, 'elsass');

function g3Layer(
  parts: ReturnType<typeof placedG3Parts>,
  materials: MaterialPalette,
  side: boolean,
  gpu: boolean,
) {
  return coachLayer(
    gpu ? parts.filter((p) => fixedBoilerPart(p) && !isG3MovingPart(p)) : parts,
    { ...materials, locomotivePaint: materials.iron },
    side,
    t3WheelPlanes(parts),
  );
}
