import { attachWorkshop, fixedBoilerPart } from './workshop-animation';
import {
  P8_TENDER_GAP,
  p8TenderPoint,
  raiseTenderPoint,
} from '../shared/p8-geometry';
import { G81_TENDER_PANEL_CENTER } from './g81-tender-lining';
import { point } from './modular/assembly';
import { isP8MovingPart } from './p8-moving-parts';
import { attachP8Animation } from './p8-animation';
import { P8 } from './p8-spec';
import { gpuActive } from './gpu/gpu-routing';
import { addLocoPlates } from './loco-plate-lettering';
import type { Plaque } from './loco-plate-lettering';
import { t3WheelPlanes } from './t3-wheel-planes';
import { Container } from 'pixi.js';
import type { MaterialPalette } from './coal-materials';
import { coachLayer } from './compartment-coach-paint';
import type { P8Variant } from './p8-model';
import { p8DisplayOffset } from './p8-model';
import { placedP8Parts } from './p8-model';

export function createP8(
  materials: MaterialPalette,
  angle = 0,
  side = false,
  variant: P8Variant = 'model',
  number = 'P 8 · 2424',
) {
  const object = new Container({ label: 'vehicle:p8:modular-draft' }),
    parts = placedP8Parts(angle, variant);
  const gpu = gpuActive() && !side;
  const body = coachLayer(
    gpu ? parts.filter((p) => fixedBoilerPart(p) && !isP8MovingPart(p)) : parts,
    { ...materials, locomotivePaint: materials.iron },
    side,
    t3WheelPlanes(parts),
  );
  object.addChild(body);
  if (gpu) attachWorkshop(object, parts, materials);
  attachP8Animation(object, body, parts, materials, angle, side, variant);
  if (variant !== 'chassis')
    addLocoPlates(object, plaques(variant), number, {
      angle,
      side,
      offset: p8DisplayOffset(variant),
    });
  return object;
}

const TENDER_EMBLEM = raiseTenderPoint(
  p8TenderPoint(point(G81_TENDER_PANEL_CENTER.x, 0, G81_TENDER_PANEL_CENTER.z)),
);

export const P8_PLAQUES: Plaque[] = [
  ['front', 7.3, 0.851, 2.91],
  ['emblem', -1.105 - P8.cabShortening, 1.33, 2.14],
  ['cab', -1.105 - P8.cabShortening, 1.33, 1.72],
  ['emblem', TENDER_EMBLEM.x - P8_TENDER_GAP, 1.335, TENDER_EMBLEM.z],
];

function plaques(variant: P8Variant) {
  return P8_PLAQUES.filter((p) =>
    variant === 'engine'
      ? p[1] > -2.63
      : variant === 'tender'
        ? p[1] < -2.63
        : true,
  );
}
