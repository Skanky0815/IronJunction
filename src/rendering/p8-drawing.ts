import type { P8Region } from '../shared/p8-geometry';
import { g81Signs } from './g81-livery';
import { p8Finish } from './p8-livery';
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
import { Container } from './scene';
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
  region: P8Region = 'preussen',
) {
  const object = new Container({ label: 'vehicle:p8:modular-draft' }),
    parts = p8Finish(placedP8Parts(angle, variant), region);
  const gpu = gpuActive() && !side;
  const body = coachLayer(
    gpu ? parts.filter((p) => fixedBoilerPart(p) && !isP8MovingPart(p)) : parts,
    { ...materials, locomotivePaint: materials.iron },
    side,
    t3WheelPlanes(parts),
  );
  object.addChild(body);
  if (gpu) attachWorkshop(object, parts, materials);
  const view = { angle, side, variant, region };
  attachP8Animation(object, body, parts, materials, view);
  if (variant !== 'chassis')
    addLocoPlates(object, plaques(variant, region), number, {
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

const cabX = -1.02 - P8.cabShortening;
const paint = 0xe6e1d3;
export const BADEN_P8_PLAQUES: Plaque[] = [
  ['cab', cabX, 1.33, 2.3, { text: 'BADEN', height: 0.105, paint }],
  ['cab', cabX, 1.33, 2.09, { text: 'P₈.', serial: true, height: 0.18, paint }],
];
const oldenburgSigns: Plaque[] = [
  P8_PLAQUES[0],
  ['cab', cabX, 1.33, 2.24, { text: 'G.O.E.', height: 0.12 }],
  ['cab', cabX, 1.33, 1.99, { text: '', serial: true, height: 0.14 }],
  [
    'tender',
    TENDER_EMBLEM.x - P8_TENDER_GAP,
    1.335,
    TENDER_EMBLEM.z,
    { text: 'G.O.E.', height: 0.16 },
  ],
];
const mecklenburgSigns = g81Signs(P8_PLAQUES, 'mecklenburg');
export const p8Signs = (region: P8Region) =>
  region === 'oldenburg'
    ? oldenburgSigns
    : region === 'mecklenburg'
      ? mecklenburgSigns
      : region === 'baden'
        ? BADEN_P8_PLAQUES
        : P8_PLAQUES;
function plaques(variant: P8Variant, region: P8Region) {
  return p8Signs(region).filter((p) =>
    variant === 'engine'
      ? p[1] > -2.63
      : variant === 'tender'
        ? p[1] < -2.63
        : true,
  );
}
