import { g81Finish, g81Signs, type G81Region } from './g81-livery';
import {
  isG7,
  G71,
  G72,
  G73,
  G82,
  G83,
  wetGoods,
  type GoodsVariant,
} from '../shared/g9-geometry';
import { G80 } from '../shared/g80-geometry';
import { attachWorkshop, fixedBoilerPart } from './workshop-animation';
import { G81_TENDER_PANEL_CENTER } from './g81-tender-lining';
import { isG81MovingPart } from './g81-moving-parts';
import { attachG81Animation } from './g81-animation';
import { gpuActive } from './gpu/gpu-routing';
import { addLocoPlates } from './loco-plate-lettering';
import type { Plaque } from './loco-plate-lettering';
import { t3WheelPlanes } from './t3-wheel-planes';
import { Container } from './scene';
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
  short: GoodsVariant = false,
  region: G81Region = 'preussen',
) {
  const object = new Container({ label: 'vehicle:g81:modular-draft' }),
    base = placedG81Parts(angle, variant, short),
    parts = g81Finish(base, region);
  const gpu = gpuActive() && !side;
  const body = engineLayer(parts, materials, side, gpu);
  object.addChild(body);
  if (gpu) attachWorkshop(object, parts, materials);
  const view = { angle, side, variant, short, region };
  attachG81Animation(object, body, parts, materials, view);
  if (variant !== 'chassis')
    addLocoPlates(object, plaques(variant, short, region), number, {
      angle,
      side,
      offset: g81DisplayOffset(variant, short) + (short ? G80.shift : 0),
    });
  return object;
}

export const G81_PLAQUES: Plaque[] = [
  ['front', 7.32, 0.86, 2.67],
  ['emblem', -1.15, 1.315, 2.12],
  ['cab', -1.15, 1.315, 1.68],
  ['emblem', G81_TENDER_PANEL_CENTER.x, 1.35, G81_TENDER_PANEL_CENTER.z],
];

export function plaques(
  variant: G81Variant,
  short: GoodsVariant,
  region: G81Region = 'preussen',
) {
  if (short === 'g82' || short === 'g83')
    return g82Plaques(variant, short === 'g83' ? G83 : G82);
  const signs = baseSigns(short, region);
  const wet = wetGoods(short);
  if (wet)
    for (const sign of signs)
      sign[1] += sign[0] === 'front' ? -wet.shift : wet.shift;
  if (isG7(short)) {
    signs[0][3] -= 0.3;
    signs[0][2] = 0.818;
    signs[3][3] -= G71.tenderDrop / 2;
  }
  if (wet && (short === 'g72' || short === 'g73'))
    compoundPlaques(signs, wet.shift, short === 'g73');
  return signs.filter((p) =>
    variant === 'engine'
      ? p[1] > -2.63
      : variant === 'tender'
        ? p[1] < -2.63
        : true,
  );
}

function g82Plaques(variant: G81Variant, g: typeof G82): Plaque[] {
  const shift = g.endShift - G80.shift;
  const signs: Plaque[] = [
    ['front', 7 - g.endShift - G80.shift, 0.945, 3.08],
    ['emblem', -1.84 + shift, 1.315, 2.33],
    ['cab', -1.84 + shift, 1.315, 1.96],
    [
      'emblem',
      G81_TENDER_PANEL_CENTER.x + shift,
      1.35,
      G81_TENDER_PANEL_CENTER.z + (g === G83 ? 0.12 : 0),
    ],
  ];
  return variant === 'engine'
    ? signs.slice(0, 3)
    : variant === 'tender'
      ? signs.slice(3)
      : signs;
}
function compoundPlaques(signs: Plaque[], shift: number, early: boolean) {
  signs[0] = early
    ? ['front', 7.285 - shift, 0.897, 2.755 - G73.bodyDrop]
    : ['front', 7.285 - shift, 0.845, 2.43];
  signs[3][1] = (G72.tank.back + G72.tank.front) / 2 + shift;
  if (early) {
    signs[1][3] = 1.96;
    signs[2][3] = 1.64;
  }
}

function engineLayer(
  parts: ReturnType<typeof placedG81Parts>,
  materials: MaterialPalette,
  side: boolean,
  gpu: boolean,
) {
  return coachLayer(
    gpu
      ? parts.filter((p) => fixedBoilerPart(p) && !isG81MovingPart(p))
      : parts,
    { ...materials, locomotivePaint: materials.iron },
    side,
    t3WheelPlanes(parts),
  );
}

function baseSigns(short: GoodsVariant, region: G81Region): Plaque[] {
  return short
    ? [
        ['front', 7.17, 0.86, 2.89],
        ['emblem', -1.03 + G80.cabOffset, 1.315, 2.12],
        ['cab', -1.03 + G80.cabOffset, 1.315, 1.68],
        ['emblem', -4.37, 1.314, 2.02],
      ]
    : g81Signs(G81_PLAQUES, region);
}
