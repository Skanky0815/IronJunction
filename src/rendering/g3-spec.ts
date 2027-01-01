import {
  G3_FRONT,
  G3_JOINT,
  G3_LENGTH,
  G3_SAND_INLET,
  G3_TENDER_FRONT,
} from '../shared/g3-geometry';
import { LOCO_PAINT } from './loco-paint';
import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';

const beam = G3_FRONT - 0.65;
const frontAxle = beam - 2.15;
const middleAxle = frontAxle - 1.85;
const rearAxle = middleAxle - 1.45;
const tenderAxle = (i: number) => G3_TENDER_FRONT - 1.116 - i * 1.65;

export const G3 = {
  ...LOCO_PAINT,
  length: G3_LENGTH,
  front: beam,
  rear: -G3_FRONT + 0.62,
  joint: G3_JOINT,
  tenderFront: G3_TENDER_FRONT,
  axles: [rearAxle, middleAxle, frontAxle],
  radius: 0.665,
  tenderAxles: [2, 1, 0].map(tenderAxle),
  tenderRadius: 0.495,
  bufferZ: 1.05,
  deckZ: 1.19,
  boilerZ: 1.88,
  boilerRadius: 0.69,
  fireboxHalf: 0.62,
  fireboxFront: 1.11,
  backhead: -0.45,
  cabFront: 0.18,
  frameRear: -0.23,
  cabRear: G3_JOINT + 0.02,
  roofRear: -1.85,
  smokeboxRear: 5.36,
  smokeboxFront: 6.5,
  cylinderRear: 5.57,
  cylinderFront: 6.42,
  chimneyX: 5.93,
  domeX: 4.72,
  sandX: G3_SAND_INLET.x,
  steel: 0xb1b5a4,
  gearSteel: LOCO_PAINT.motion,
  brass: 0xbba46a,
  copper: 0xa4593a,
  glass: 0x829c9e,
  lining: 0x975e53,
};

export type G3Region = 'preussen' | 'elsass' | 'mecklenburg';
export const G3M_RADIUS = 0.675;
export const g3Radius = (region: G3Region) =>
  region === 'mecklenburg' ? G3M_RADIUS : G3.radius;
export const G3_TOP = G3.boilerZ + G3.boilerRadius;
export const G3_CAB_HALF = 1.33;
export const G3_EAVE = 3.45;
export const g3RoofHeight = (y: number) =>
  G3_EAVE + 0.25 * (1 - (y / G3_CAB_HALF) ** 2);

const PAINTED = [
  G3.green,
  G3.greenLight,
  G3.red,
  G3.darkRed,
  G3.black,
  G3.roof,
  G3.lining,
];

export function g3Part(
  id: string,
  shapes: Part['shapes'],
  parent = 'engine',
  origin: Vec3 = point(),
): Part {
  return {
    id: `g3:${id}`,
    parent: `g3:${parent}`,
    origin,
    shapes: shapes.map((s) =>
      !s.material && PAINTED.includes(s.color)
        ? { ...s, material: 'locomotivePaint' }
        : s,
    ),
  };
}

export const G3_EL_TENDER = [G3.tenderAxles[0], G3.tenderAxles[2]];
