import { enginePaint, elsassPaint } from './engine-paint';
import { panelPaint } from './prussian-panel';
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
import { G81_TENDER_PANEL as panel } from './g81-tender-lining';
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

type DrawingSpec = {
  id: string;
  number: string;
  signs: Plaque[];
  joint: number;
  placed: typeof placedG10lParts;
  moving: typeof placedG10lMovingParts;
  animated: typeof isG10lMovingPart;
  offset: typeof g10lDisplayOffset;
};
type View = { angle: number; side: boolean; variant: G3Variant };
function bodyLayer(
  spec: DrawingSpec,
  parts: ReturnType<DrawingSpec['placed']>,
  materials: MaterialPalette,
  gpu: boolean,
  side: boolean,
) {
  return coachLayer(
    gpu ? parts.filter((w) => fixedBoilerPart(w) && !spec.animated(w)) : parts,
    { ...materials, locomotivePaint: materials.iron },
    side,
    t3WheelPlanes(parts),
  );
}
function drawTender(
  spec: DrawingSpec,
  materials: MaterialPalette,
  view: View,
  number: string,
) {
  const { angle, variant, side } = view;
  const object = new Container({
    label: 'vehicle:' + spec.id + ':modular-draft',
  });
  const parts = spec.placed(angle, variant),
    gpu = gpuActive() && !side;
  const body = bodyLayer(spec, parts, materials, gpu, side);
  object.addChild(body);
  if (gpu) attachWorkshop(object, parts, materials);
  attachG3Animation(
    object,
    body,
    parts,
    materials,
    view,
    spec.moving,
    spec.animated,
  );
  if (variant !== 'chassis') fitPlates(object, spec, view, number);
  return object;
}
function fitPlates(
  object: Container,
  spec: DrawingSpec,
  view: View,
  number: string,
) {
  const { variant } = view;
  const signs = spec.signs.filter(([, x]) =>
    variant === 'engine'
      ? x > spec.joint
      : variant === 'tender'
        ? x < spec.joint
        : true,
  );
  addLocoPlates(object, signs, number, {
    ...view,
    offset: spec.offset(variant),
  });
}
export function tenderDrawing(spec: DrawingSpec) {
  return (
    materials: MaterialPalette,
    angle = 0,
    side = false,
    variant: G3Variant = 'model',
    number = spec.number,
  ) => drawTender(spec, materials, { angle, side, variant }, number);
}
const g10Spec: DrawingSpec = {
  id: 'g10l',
  number: G10L_NUMBER,
  signs: G10L_PLAQUES,
  joint: G10L.joint,
  placed: placedG10lParts,
  moving: placedG10lMovingParts,
  animated: isG10lMovingPart,
  offset: g10lDisplayOffset,
};
export const createG10l = tenderDrawing(g10Spec);
const paintEL = enginePaint(...elsassPaint);
export const placedG10El: typeof placedG10lParts = (...args) =>
  placedG10lParts(...args).map((part) => ({
    ...part,
    shapes: part.id.endsWith('-lining')
      ? []
      : part.shapes
          .filter((q) => !panelPaint(q.color))
          .map((q) => paintEL(part.id.endsWith(':rim'), q)),
  }));
export const g10ElPlaques: Plaque[] = [
  G10L_PLAQUES[0],
  ['imperial', panelX, 1.33, 2.27],
  ['cab', panelX, 1.33, 1.89, { text: 'G 10', height: 0.115 }],
  ['tender', tenderX, 1.35, tenderZ, { text: 'E.L.', height: 0.18 }],
];
export const createG10El = tenderDrawing({
  ...g10Spec,
  placed: placedG10El,
  moving: (angle, m, v) =>
    placedG10El(angle, v, m, true).filter((p) => p.shapes.length),
  signs: g10ElPlaques,
});
