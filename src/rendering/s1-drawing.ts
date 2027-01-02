import { ruhrPanelX } from './s1-cab';
import { g81Signs } from './g81-livery';
import {
  placedP31MParts,
  movingP31M,
  placedP2MParts,
  movingP2M,
  p2mSigns,
} from './p2-mecklenburg';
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
  placedG42Parts,
  placedG43Parts,
  placedG42MovingParts,
  placedG43MovingParts,
  placedG41Parts,
  placedG41MovingParts,
  placedG54Parts,
  placedG54MovingParts,
  placedG51Parts,
  placedG51MovingParts,
  placedG2Parts,
  placedG2MovingParts,
  placedG1Parts,
  placedG1MovingParts,
  placedP1Parts,
  placedP1MovingParts,
  placedP2Parts,
  placedP2MovingParts,
  placedP32Parts,
  placedP32MovingParts,
  placedP31Parts,
  placedP31MovingParts,
  placedS1MovingParts,
  isS1MovingPart,
  s1DisplayOffset,
} from './s1-model';
import { type G3Variant } from './g3-model';
import { S1, p2TenderShift, singleLeading } from '../shared/s1-geometry';
import { t3WheelPlanes } from './t3-wheel-planes';

export const S1_NUMBER = 'S 1 · 501';
export const S1_PLAQUES: Plaque[] = [
  ['front', 5.974, 0.721, 2.28],
  ['emblem', -0.31, 1.355, 1.92],
  ['cab', -0.31, 1.355, 1.59],
  ['emblem', -4.1, 1.345, 1.93],
];

export const P32_PLAQUES: Plaque[] = [
  ...S1_PLAQUES.slice(0, 3),
  ['emblem', -4.26, 1.345, 1.86],
];
export const P2_PLAQUES: Plaque[] = [
  ...S1_PLAQUES.slice(0, 3),
  ['emblem', -4.26 + p2TenderShift, 1.345, 1.86],
];
export const P1_PLAQUES: Plaque[] = [
  S1_PLAQUES[0],
  ['emblem', ruhrPanelX, 1.357, 1.835],
  ['cab', ruhrPanelX, 1.357, 1.515],
  [
    'emblem',
    -4.235 + singleLeading.p32.half - singleLeading.p1.half,
    1.348,
    1.87,
  ],
];
export const G1_PLAQUES: Plaque[] = [
  ['front', 5.266, 0.721, 2.28],
  ...P1_PLAQUES.slice(1, 3),
  ['emblem', -3.85, 1.305, 1.81],
];
export const G2_PLAQUES: Plaque[] = [
  ...P1_PLAQUES.slice(0, 3),
  [
    'emblem',
    -4.235 + singleLeading.p32.half - singleLeading.g2.half,
    1.348,
    1.87,
  ],
];
export const G51_PLAQUES: Plaque[] = [
  ['front', 6.35, 0.727, singleLeading.g51.boilerZ + 0.225],
  ['emblem', -0.46 + singleLeading.g51.cabShift, 1.357, 1.85],
  ['cab', -0.46 + singleLeading.g51.cabShift, 1.357, 1.547],
  ['emblem', -4.1 + S1.half - singleLeading.g51.half, 1.345, 1.93],
];
export const G54_PLAQUES: Plaque[] = [
  ['front', 6.27, 0.733, singleLeading.g54.boilerZ + 0.205],
  ['emblem', -0.284 + singleLeading.g54.cabShift, 1.357, 1.78],
  ['cab', -0.284 + singleLeading.g54.cabShift, 1.357, 1.52],
  ['emblem', -4.1 + S1.half - singleLeading.g54.half, 1.345, 1.93],
];
export const G41_PLAQUES: Plaque[] = [
  ['front', 6.116, 0.735, 2.175],
  ['emblem', -0.414, 1.355, 2],
  ['cab', -0.414, 1.355, 1.65],
  ['emblem', -4.1 + S1.half - singleLeading.g41.half, 1.345, 1.93],
];
export const G42_PLAQUES: Plaque[] = [
  ['front', 6.043, 0.718, 2.28],
  ['emblem', -0.487, 1.355, 1.86],
  ['cab', -0.487, 1.355, 1.48],
  ['emblem', -4.307, 1.347, 1.87],
];
export const G43_PLAQUES: Plaque[] = [
  ['front', 5.94, 0.725, 2.37],
  ['emblem', -0.41, 1.355, 1.83],
  ['cab', -0.41, 1.355, 1.53],
  ['emblem', -4.176, 1.347, 1.87],
];
const assemblies = {
  g42: [placedG42Parts, placedG42MovingParts],
  g43: [placedG43Parts, placedG43MovingParts],
  g41: [placedG41Parts, placedG41MovingParts],
  g54: [placedG54Parts, placedG54MovingParts],
  g51: [placedG51Parts, placedG51MovingParts],
  g2: [placedG2Parts, placedG2MovingParts],
  g1: [placedG1Parts, placedG1MovingParts],
  p31m: [placedP31MParts, movingP31M],
  p2m: [placedP2MParts, movingP2M],
  s1: [placedS1Parts, placedS1MovingParts],
  p31: [placedP31Parts, placedP31MovingParts],
  p1: [placedP1Parts, placedP1MovingParts],
  p2: [placedP2Parts, placedP2MovingParts],
  p32: [placedP32Parts, placedP32MovingParts],
} as const;
export function createS1(
  materials: MaterialPalette,
  angle = 0,
  side = false,
  variant: G3Variant = 'model',
  number = S1_NUMBER,
  key: keyof typeof assemblies = 's1',
) {
  const [place, moving] = assemblies[key];
  const object = new Container({ label: 'vehicle:' + key + ':modular-draft' }),
    parts = place(angle, variant),
    gpu = gpuActive() && !side;
  const body = bodyLayer(parts, materials, gpu, side),
    view = { angle, side, variant };
  object.addChild(body);
  attachG3Animation(
    object,
    body,
    parts,
    workshopMaterials(materials),
    view,
    moving,
    isS1MovingPart,
  );
  if (variant === 'chassis') return object;
  const offset = s1DisplayOffset(variant, singleLeading[key]);
  addLocoPlates(object, plaques(variant, key), number, { ...view, offset });
  return object;
}

const seriesPlates = {
  g54: G54_PLAQUES,
  g42: G42_PLAQUES,
  g43: G43_PLAQUES,
  g41: G41_PLAQUES,
  g51: G51_PLAQUES,
  g2: G2_PLAQUES,
  g1: G1_PLAQUES,
  p1: P1_PLAQUES,
  p2: P2_PLAQUES,
  p32: P32_PLAQUES,
  p31: S1_PLAQUES,
  s1: S1_PLAQUES,
};
function plaques(variant: G3Variant, key: keyof typeof assemblies) {
  const plates =
    key === 'p31m'
      ? g81Signs(S1_PLAQUES, 'mecklenburg')
      : key === 'p2m'
        ? p2mSigns(P2_PLAQUES)
        : seriesPlates[key];
  return plates.filter(([, x]) =>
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

export function createP31(
  materials: MaterialPalette,
  angle = 0,
  side = false,
  variant: G3Variant = 'model',
  number = 'P 3.1 · 1601',
) {
  return createS1(materials, angle, side, variant, number, 'p31');
}
export function createP32(
  materials: MaterialPalette,
  angle = 0,
  side = false,
  variant: G3Variant = 'model',
  number = 'P 3.2 · 1731',
) {
  return createS1(materials, angle, side, variant, number, 'p32');
}
export const createG42: typeof createP2 = (m, a, s, v, n = 'G 4.2 · 4105') =>
  createS1(m, a, s, v, n, 'g42');
export const createG43: typeof createP2 = (m, a, s, v, n = 'G 4.3 · 4106') =>
  createS1(m, a, s, v, n, 'g43');
export const createG41: typeof createP2 = (m, a, s, v, n = 'G 4.1 · 4104') =>
  createS1(m, a, s, v, n, 'g41');
export const createG51: typeof createP2 = (m, a, s, v, n = 'G 5.1 · 4107') =>
  createS1(m, a, s, v, n, 'g51');

export const createG54: typeof createP2 = (m, a, s, v, n = 'G 5.4 · 4110') =>
  createS1(m, a, s, v, n, 'g54');
export const createG2: typeof createP2 = (m, a, s, v, n = 'G 2 · 4102') =>
  createS1(m, a, s, v, n, 'g2');
export const createG1: typeof createP2 = (m, a, s, v, n = 'G 1 · 4101') =>
  createS1(m, a, s, v, n, 'g1');
export const createP1: typeof createP2 = (m, a, s, v, n = 'P 1 · 2101') =>
  createS1(m, a, s, v, n, 'p1');
export function createP2(
  materials: MaterialPalette,
  angle = 0,
  side = false,
  variant: G3Variant = 'model',
  number = 'P 2 · 1501',
) {
  return createS1(materials, angle, side, variant, number, 'p2');
}

export const createP2M = (
  materials: MaterialPalette,
  angle = 0,
  side = false,
  variant: G3Variant = 'model',
  number = 'P 2 · 60',
) => createS1(materials, angle, side, variant, number, 'p2m');

export const createP31M = (
  materials: MaterialPalette,
  angle = 0,
  side = false,
  variant: G3Variant = 'model',
  number = 'P 3.1 · 101',
) => createS1(materials, angle, side, variant, number, 'p31m');
