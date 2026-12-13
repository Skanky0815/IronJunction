import { attachWorkshop, fixedBoilerPart } from './workshop-animation';
import { G81_TENDER_PANEL_CENTER } from './g81-tender-lining';
import { isG81MovingPart } from './g81-moving-parts';
import { attachG81Animation } from './g81-animation';
import { gpuActive } from './gpu/gpu-routing';
import { addLocoPlates } from './loco-plate-lettering';
import type { Plaque } from './loco-plate-lettering';
import { t3WheelPlanes } from './t3-wheel-planes';
import { Container } from 'pixi.js';
import type { MaterialPalette } from './coal-materials';
import { coachLayer } from './compartment-coach-paint';
import type { G81Variant } from './g81-model';
import { g81DisplayOffset } from './g81-model';
import { placedG81Parts } from './g81-model';

export function createG81(
  materials: MaterialPalette,
  angle = 0,
  side = false,
  variant: G81Variant = 'model',
  number = 'G 8.1 · 5174',
) {
  const object = new Container({ label: 'vehicle:g81:modular-draft' }),
    parts = placedG81Parts(angle, variant);
  const gpu = gpuActive() && !side;
  const body = coachLayer(
    gpu
      ? parts.filter((p) => fixedBoilerPart(p) && !isG81MovingPart(p))
      : parts,
    { ...materials, locomotivePaint: materials.iron },
    side,
    t3WheelPlanes(parts),
  );
  object.addChild(body);
  if (gpu) attachWorkshop(object, parts, materials);
  attachG81Animation(object, body, parts, materials, angle, side, variant);
  if (variant !== 'chassis')
    addLocoPlates(object, plaques(variant), number, {
      angle,
      side,
      offset: g81DisplayOffset(variant),
    });
  return object;
}

export const G81_PLAQUES: Plaque[] = [
  ['front', 7.32, 0.86, 2.67],
  ['emblem', -1.15, 1.315, 2.12],
  ['cab', -1.15, 1.315, 1.68],
  ['emblem', G81_TENDER_PANEL_CENTER.x, 1.35, G81_TENDER_PANEL_CENTER.z],
];

function plaques(variant: G81Variant) {
  return G81_PLAQUES.filter((p) =>
    variant === 'engine'
      ? p[1] > -2.63
      : variant === 'tender'
        ? p[1] < -2.63
        : true,
  );
}
