import { attachWorkshop, fixedBoilerPart } from './workshop-animation';
import { Container } from './scene';
import type { MaterialPalette } from './coal-materials';
import { coachLayer } from './compartment-coach-paint';
import { gpuActive } from './gpu/gpu-routing';
import { addLocoPlates } from './loco-plate-lettering';
import type { Plaque } from './loco-plate-lettering';
import { attachG3Animation } from './g3-animation';
import {
  placedG10lParts,
  placedG10lMovingParts,
  isG10lMovingPart,
  g10lDisplayOffset,
} from './g10l-model';
import { type G3Variant } from './g3-model';
import { G10L } from '../shared/g10l-geometry';
import { fullTenderPanel as panel } from './g81-tender-lining';
import { P8 } from './p8-spec';
import { t3WheelPlanes } from './t3-wheel-planes';

export const G10L_NUMBER = 'G 10 · 5401';
const panelX =
  (P8.cabRear + P8.cabFront + G10L.cabExtension) / 2 + G10L.cabShift;
const tenderX = (panel.from + panel.to) / 2 - G10L.extension;
const tenderZ = (panel.low + panel.high) / 2;
export const G10L_PLAQUES: Plaque[] = [
  ['front', 7.25, 0.85, 2.91],
  ['emblem', panelX, 1.33, 2.27],
  ['cab', panelX, 1.33, 1.89],
  ['emblem', tenderX, 1.35, tenderZ],
];

export function createG10l(
  materials: MaterialPalette,
  angle = 0,
  side = false,
  variant: G3Variant = 'model',
  number = G10L_NUMBER,
) {
  const object = new Container({ label: 'vehicle:g10l:modular-draft' }),
    parts = placedG10lParts(angle, variant),
    gpu = gpuActive() && !side;
  const body = bodyLayer(parts, materials, gpu, side);
  object.addChild(body);
  if (gpu) attachWorkshop(object, parts, materials);
  const view = { angle, side, variant };
  attachG3Animation(
    object,
    body,
    parts,
    materials,
    view,
    placedG10lMovingParts,
    isG10lMovingPart,
  );
  if (variant === 'chassis') return object;
  addLocoPlates(object, plaques(variant), number, {
    ...view,
    offset: g10lDisplayOffset(variant),
  });
  return object;
}

function plaques(variant: G3Variant) {
  return G10L_PLAQUES.filter(([, x]) =>
    variant === 'engine'
      ? x > G10L.joint
      : variant === 'tender'
        ? x < G10L.joint
        : true,
  );
}

function bodyLayer(
  parts: ReturnType<typeof placedG10lParts>,
  materials: MaterialPalette,
  gpu: boolean,
  side: boolean,
) {
  return coachLayer(
    gpu
      ? parts.filter((p) => fixedBoilerPart(p) && !isG10lMovingPart(p))
      : parts,
    { ...materials, locomotivePaint: materials.iron },
    side,
    t3WheelPlanes(parts),
  );
}
