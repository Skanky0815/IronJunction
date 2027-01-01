import {
  mountainCylinderX,
  mountainPlateZ,
  mountainPlateY,
} from '../shared/p10-geometry';
import { borriesNumber } from '../shared/s101-borries';
import { compoundSignZ } from './s101-details';
import {
  s101ElDrawing,
  s5ElDrawing,
  borriesDrawing,
  s4ElDrawing,
  s3ElDrawing,
  s3ElNumber,
} from './s3-elsass';
import {
  passengerDrawing,
  passengerLiveries,
  type PassengerKey,
} from './p42-liveries';
import { passengerEmblemX } from './p42-tender';
import { workshopMaterials } from './workshop-materials';
import { Container } from './scene';
import type { MaterialPalette } from './coal-materials';
import { coachLayer } from './compartment-coach-paint';
import { gpuActive } from './gpu/gpu-routing';
import { addLocoPlates, type Plaque } from './loco-plate-lettering';
import { attachG3Animation } from './g3-animation';
import {
  placedS3Parts,
  placedS51Parts,
  placedVIIIV1Parts,
  placedS2Parts,
  placedS7Parts,
  placedP7Parts,
  placedP10Parts,
  placedP6Parts,
  placedS2MovingParts,
  placedS7MovingParts,
  placedP7MovingParts,
  placedP10MovingParts,
  placedP6MovingParts,
  placedXIIH2Parts,
  placedVIIIV1MovingParts,
  placedXIIH2MovingParts,
  placedP41Parts,
  placedP41MovingParts,
  placedP42Parts,
  placedP41OParts,
  placedS52OParts,
  placedS3OParts,
  placedS52Parts,
  placedP42MovingParts,
  placedP41OMovingParts,
  placedS52OMovingParts,
  placedS3OMovingParts,
  placedS52MovingParts,
  placedS6Parts,
  placedS10Parts,
  placedS102Parts,
  placedS102MovingParts,
  placedS101Parts,
  placedS6MovingParts,
  placedS10MovingParts,
  placedS101MovingParts,
  placedS51MovingParts,
  placedS4Parts,
  placedS4MovingParts,
  placedS3MovingParts,
  isS3MovingPart,
  expressOffset,
} from './s3-model';
import { type G3Variant } from './g3-model';
import { s4NumberMount } from './s4-smokebox';
import {
  P10,
  S3,
  S6,
  S10,
  S101,
  tenEmblemZ,
  type ExpressKey,
} from '../shared/s3-geometry';
import { t3WheelPlanes } from './t3-wheel-planes';
export const S3_NUMBER = 'S 3 · 233';
export const S3_PLAQUES: Plaque[] = [
  ['front', 6.1, 0.746, 2.31],
  ['emblem', -1.19, 1.362, 2.08],
  ['emblem', -5.144, 1.38, 1.86],
];
export const S4_NUMBER = 'S 4 · 52';
export const S4_PLAQUES: Plaque[] = [
  ['front', s4NumberMount.x, s4NumberMount.y, s4NumberMount.z],
  ['emblem', -1.36, 1.362, 1.99],
  ['cab', -1.36, 1.362, 1.731],
  ['emblem', -5.86, 1.38, 2.0],
];
export const S51_NUMBER = 'S 5.1 · 505';
export const S51_PLAQUES: Plaque[] = [
  ['front', 5.85, 0.716, 2.625],
  ...S4_PLAQUES.slice(1),
];
export const P42_NUMBER = 'P 4.2 · 1903';
export const P42_PLAQUES: Plaque[] = [
  ['front', 5.95, 0.738, 2.35],
  ['emblem', -1.19, 1.362, 2.085],
  ['cab', -1.19, 1.362, 1.825],
  ['emblem', passengerEmblemX, 1.38, 1.99],
];
export const P41_NUMBER = 'P 4.1 · 1827';
export const P41_PLAQUES: Plaque[] = [
  ...P42_PLAQUES.slice(0, 3),
  ['emblem', -5.144, 1.38, 1.86],
];
export const P41O_NUMBER = 'P 4.1 · 107';
export const S52O_NUMBER = 'S 5.2 · 210';
export const S3O_NUMBER = 'S 3 · 151';
export const P41O_PLAQUES: Plaque[] = [
  ['front', 5.1, 0.746, 2.31],
  ['cab', -1.19, 1.362, 2.085, { text: 'G.O.E.', height: 0.12 }],
  ['cab', -1.19, 1.362, 1.825, { text: '', serial: true, height: 0.14 }],
  ['tender', -4.9, 1.38, 1.86, { text: 'G.O.E.', height: 0.16 }],
];
export const S52O_PLAQUES: Plaque[] = [
  ['cab', 2.99, 0.784, 2.5, { text: 'GERDA', height: 0.14 }],
  ['cab', -1.59, 1.362, 2.14, { text: '', serial: true, height: 0.14 }],
  ['cab', -1.59, 1.362, 1.91, { text: 'G.O.E.', height: 0.1 }],
  ['tender', -5.62, 1.38, 1.86, { text: 'G.O.E.', height: 0.16 }],
];
export function expressPlates(signs: Plaque[], number: string) {
  return signs === S52O_PLAQUES && number !== S52O_NUMBER
    ? signs.slice(1)
    : signs;
}
export const S3O_PLAQUES: Plaque[] = [
  ['front', 6.1, 0.746, 2.31],
  ['cab', -1.19, 1.362, 2.085, { text: 'G.O.E.', height: 0.12 }],
  ['cab', -1.19, 1.362, 1.825, { text: '', serial: true, height: 0.14 }],
  ['tender', -5.62, 1.38, 1.86, { text: 'G.O.E.', height: 0.16 }],
];
export const S52_NUMBER = 'S 5.2 · 502';
export const S52_PLAQUES: Plaque[] = [
  ['front', 6.01, 0.802, 2.52],
  ...S4_PLAQUES.slice(1),
];
export const S6_NUMBER = 'S 6 · 624';
export const S6_PLAQUES: Plaque[] = [
  ['front', 7.09, 0.889, S6.boilerZ + 0.19],
  ...S4_PLAQUES.slice(1),
];
export const S10_NUMBER = 'S 10 · 1008';
export const S10_PLAQUES: Plaque[] = [
  ['front', S10.numberX, 1.005, S10.boilerZ - 0.39],
  ['emblem', -1.182, 1.362, 2.305],
  ['cab', -1.182, 1.362, 1.955],
  ['emblem', -6.25, 1.38, tenEmblemZ],
];
export const S102_PLAQUES: Plaque[] = [
  ['front', S10.numberX, 1.005, S10.boilerZ],
  ...S10_PLAQUES.slice(1),
];
export const S101_NUMBER = 'S 10.1 · 1108';
export const S101_PLAQUES: Plaque[] = [
  ['front', S101.numberX, 0.905, compoundSignZ],
  ['emblem', -1.182, 1.362, 2.205],
  ['cab', -1.182, 1.362, 1.855],
  ['emblem', -6.25, 1.38, tenEmblemZ],
];
export const VIIIV1_PLAQUES: Plaque[] = [
  ['front', 4.38, 0.74, 2.49, { text: 'K.Sächs.Sts.E.B.', height: 0.096 }],
  ['cab', -1.54, 1.36, 1.94, { text: '', serial: true, height: 0.132 }],
  ['cab', -1.54, 1.36, 1.72, { text: 'VIII V1', height: 0.09 }],
];
export const createVIIIV1: typeof createS51 = (
  m,
  a,
  s,
  v,
  n = 'VIII V1 · 146',
) => createS3(m, a, s, v, n, 'viiiv1');
export const XIIH2_PLAQUES: Plaque[] = [
  ['front', 6.9, 0.809, 3.165, { text: '', serial: true, height: 0.151 }],
  ['cab', -1.18, 1.36, 2.29, { text: 'K.Sächs.Sts.E.B.', height: 0.086 }],
  ['cab', -1.18, 1.36, 2.07, { text: 'XII H2', height: 0.103 }],
  ['cab', -1.18, 1.36, 1.85, { text: 'Hartmann', height: 0.074 }],
];
export const createXIIH2: typeof createS51 = (m, a, s, v, n = 'XII H2 · 651') =>
  createS3(m, a, s, v, n, 'xiih2');
export const S2_PLAQUES: Plaque[] = [
  ['front', 5.68, 0.685, 2.6],
  ['emblem', -1.36, 1.362, 1.99],
  ['cab', -1.36, 1.362, 1.73],
  ['emblem', -5.144, 1.38, 1.86],
];
export const createS2: typeof createS51 = (m, a, s, v, n = 'S 2 · 357') =>
  createS3(m, a, s, v, n, 's2');
export const S7_PLAQUES: Plaque[] = [
  ['front', 5.96, 0.764, 2.93],
  ['emblem', -1.12, 1.362, 2.1],
  ['cab', -1.12, 1.362, 1.79],
  ['emblem', -5.86, 1.38, 2],
];
export const createS7: typeof createS51 = (m, a, s, v, n = 'S 7 · 703') =>
  createS3(m, a, s, v, n, 's7');
export const P7_PLAQUES: Plaque[] = [
  ['front', 6.49, 0.706, 2.73],
  ['emblem', -1.12, 1.362, 2.03],
  ['cab', -1.12, 1.362, 1.71],
  ['emblem', -5.86, 1.375, 2],
];
export const createP7: typeof createS51 = (m, a, s, v, n = 'P 7 · 2303') =>
  createS3(m, a, s, v, n, 'p7');
export const P10_PLAQUES: Plaque[] = [
  ['front', mountainCylinderX, mountainPlateY, mountainPlateZ, 0.16],
  ['emblem', -1.182, 1.362, 1.975 + P10.cabLift],
  ['cab', -1.182, 1.362, 1.625 + P10.cabLift],
];
export const createP10: typeof createS51 = (m, a, s, v, n = 'P 10 · 2109') =>
  createS3(m, a, s, v, n, 'p10');
export const P6_PLAQUES: Plaque[] = [
  ['front', 6.45, 0.835, 2.62],
  ['emblem', -1.36, 1.362, 1.99],
  ['cab', -1.36, 1.362, 1.73],
  ['emblem', -5.86, 1.38, 2],
];
export const createP6: typeof createS51 = (m, a, s, v, n = 'P 6 · 2124') =>
  createS3(m, a, s, v, n, 'p6');
const drawings = {
  s2: [placedS2Parts, placedS2MovingParts, S2_PLAQUES],
  s7: [placedS7Parts, placedS7MovingParts, S7_PLAQUES],
  p7: [placedP7Parts, placedP7MovingParts, P7_PLAQUES],
  p10: [placedP10Parts, placedP10MovingParts, P10_PLAQUES],
  p6: [placedP6Parts, placedP6MovingParts, P6_PLAQUES],
  s6: [placedS6Parts, placedS6MovingParts, S6_PLAQUES],
  s102: [placedS102Parts, placedS102MovingParts, S102_PLAQUES],
  s10: [placedS10Parts, placedS10MovingParts, S10_PLAQUES],
  s101: [placedS101Parts, placedS101MovingParts, S101_PLAQUES],
  s3: [placedS3Parts, placedS3MovingParts, S3_PLAQUES],
  s4: [placedS4Parts, placedS4MovingParts, S4_PLAQUES],
  viiiv1: [placedVIIIV1Parts, placedVIIIV1MovingParts, VIIIV1_PLAQUES],
  xiih2: [placedXIIH2Parts, placedXIIH2MovingParts, XIIH2_PLAQUES],
  p41: [placedP41Parts, placedP41MovingParts, P41_PLAQUES],
  p42: [placedP42Parts, placedP42MovingParts, P42_PLAQUES],
  p41o: [placedP41OParts, placedP41OMovingParts, P41O_PLAQUES],
  s52o: [placedS52OParts, placedS52OMovingParts, S52O_PLAQUES],
  s3o: [placedS3OParts, placedS3OMovingParts, S3O_PLAQUES],
  s52: [placedS52Parts, placedS52MovingParts, S52_PLAQUES],
  s51: [placedS51Parts, placedS51MovingParts, S51_PLAQUES],
} as const;
export const createS5El: typeof createS51 = (m, a, s, v, n = 'S 5 · 501') =>
  createS3(m, a, s, v, n, 's51', s5ElDrawing);
export function createS51(
  materials: MaterialPalette,
  angle = 0,
  side = false,
  variant: G3Variant = 'model',
  number = S51_NUMBER,
) {
  return createS3(materials, angle, side, variant, number, 's51');
}
export const createS6: typeof createS51 = (m, a, s, v, n = S6_NUMBER) =>
  createS3(m, a, s, v, n, 's6');
export const createS10: typeof createS51 = (m, a, s, v, n = S10_NUMBER) =>
  createS3(m, a, s, v, n, 's10');
export const createS102: typeof createS51 = (m, a, s, v, n = 'S 10.2 · 1201') =>
  createS3(m, a, s, v, n, 's102');
function elCompound(view: typeof s101ElDrawing, number: string) {
  return (
    m: MaterialPalette,
    a = 0,
    s = false,
    v: G3Variant = 'model',
    n = number,
  ) => createS3(m, a, s, v, n, 's101', view);
}
export const createS101El = elCompound(s101ElDrawing, 'S 10.1 · 1101');
export const createBorries = elCompound(borriesDrawing, borriesNumber);
export const createS101: typeof createS51 = (m, a, s, v, n = S101_NUMBER) =>
  createS3(m, a, s, v, n, 's101');
export function regionalP42(key: string) {
  if (key !== 'p42o' && key !== 'p42m') return createP42;
  return passengerView(key);
}
function passengerView(key: PassengerKey) {
  return (
    materials: MaterialPalette,
    angle = 0,
    side = false,
    variant: G3Variant = 'model',
    number = passengerLiveries[key].number,
  ) =>
    createS3(
      materials,
      angle,
      side,
      variant,
      number,
      'p42',
      passengerDrawing(key),
    );
}
export const createP42: typeof createS51 = (m, a, s, v, n = P42_NUMBER) =>
  createS3(m, a, s, v, n, 'p42');
export const createP41: typeof createS51 = (m, a, s, v, n = P41_NUMBER) =>
  createS3(m, a, s, v, n, 'p41');
export const createP41O: typeof createS51 = (m, a, s, v, n = P41O_NUMBER) =>
  createS3(m, a, s, v, n, 'p41o');
export const createS52O: typeof createS51 = (m, a, s, v, n = S52O_NUMBER) =>
  createS3(m, a, s, v, n, 's52o');
export const createS3O: typeof createS51 = (m, a, s, v, n = S3O_NUMBER) =>
  createS3(m, a, s, v, n, 's3o');
export const createS52: typeof createS51 = (m, a, s, v, n = S52_NUMBER) =>
  createS3(m, a, s, v, n, 's52');
export const createS4: typeof createS51 = (m, a, s, v, n = S4_NUMBER) =>
  createS3(m, a, s, v, n, 's4');
export function createS4El(
  materials: MaterialPalette,
  angle = 0,
  side = false,
  variant: G3Variant = 'model',
  number = 'S 4 · 401',
) {
  return createS3(materials, angle, side, variant, number, 's3', s4ElDrawing);
}
export function createS3El(
  materials: MaterialPalette,
  angle = 0,
  side = false,
  variant: G3Variant = 'model',
  number = s3ElNumber,
) {
  return createS3(materials, angle, side, variant, number, 's3', s3ElDrawing);
}
export function createS3(
  materials: MaterialPalette,
  angle = 0,
  side = false,
  variant: G3Variant = 'model',
  number = S3_NUMBER,
  family: ExpressKey = 's3',
  [placed, moving, signs]: (typeof drawings)[ExpressKey] = drawings[family],
) {
  const object = new Container({ label: 'vehicle:' + family + ':modular' }),
    parts = placed(angle, variant),
    gpu = gpuActive() && !side;
  const body = bodyLayer(parts, materials, gpu, side);
  object.addChild(body);
  const view = { angle, side, variant };
  attachG3Animation(
    object,
    body,
    parts,
    workshopMaterials(materials),
    view,
    moving,
    isS3MovingPart,
  );
  if (variant === 'chassis') return object;
  const offset = expressOffset(variant, family),
    plates = plaques(variant, signs, number);
  addLocoPlates(object, plates, number, { ...view, offset });
  return object;
}

function plaques(variant: G3Variant, signs: Plaque[], number: string) {
  return expressPlates(signs, number).filter(([, x]) =>
    variant === 'engine'
      ? x > S3.joint
      : variant === 'tender'
        ? x < S3.joint
        : true,
  );
}

function bodyLayer(
  parts: ReturnType<typeof placedS3Parts>,
  materials: MaterialPalette,
  gpu: boolean,
  side: boolean,
) {
  return coachLayer(
    gpu ? parts.filter((p) => !isS3MovingPart(p)) : parts,
    { ...materials, locomotivePaint: materials.iron },
    side,
    t3WheelPlanes(parts),
  );
}
