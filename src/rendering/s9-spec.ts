import {
  S9_FRONT,
  S9_JOINT,
  S9_LENGTH,
  S9_SAND_INLET,
  S9_TENDER_FRONT,
} from '../shared/s9-geometry';
import { LOCO_PAINT } from './loco-paint';
import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';

const beam = S9_FRONT - 0.65;
const leadingFront = beam - 0.91;
const leadingRear = leadingFront - 2.2;
const drivingFront = leadingRear - 2.35;
const drivingRear = drivingFront - 2.3;
const tenderAxle = (i: number) =>
  S9_TENDER_FRONT - 1.32 - [0, 1.6, 3.8, 5.4][i];

export const S9 = {
  ...LOCO_PAINT,
  length: S9_LENGTH,
  front: beam,
  rear: -beam,
  joint: S9_JOINT,
  tenderFront: S9_TENDER_FRONT,
  leading: [leadingRear, leadingFront],
  leadingCenter: (leadingRear + leadingFront) / 2,
  axles: [drivingRear, drivingFront],
  radius: 0.99,
  trailing: drivingRear - 3.9,
  trailingRadius: 0.625,
  tenderAxles: [3, 2, 1, 0].map(tenderAxle),
  tenderBogieCenters: [
    (tenderAxle(3) + tenderAxle(2)) / 2,
    (tenderAxle(1) + tenderAxle(0)) / 2,
  ],
  bufferZ: 1.05,
  boilerZ: 2.675,
  boilerRadius: 0.82,
  deckZ: 2.0,
  cabFront: -0.3,
  cabRear: -2.12,
  roofRear: -2.54,
  cabFloorZ: 1.62,
  fireboxFront: 1.45,
  smokeboxRear: 6.97,
  smokeboxFront: 9.15,
  cylinderRear: 7.75,
  chimneyX: 8.1,
  domeX: (2.7 + 3.85 + 0.035) / 2,
  sandX: S9_SAND_INLET.x,
  steel: 0xb1b5a4,
  gearSteel: LOCO_PAINT.motion,
  brass: 0xbba46a,
  copper: 0xa4593a,
  glass: 0x829c9e,
  lining: 0x975e53,
};

const PAINTED = [
  S9.green,
  S9.greenLight,
  S9.red,
  S9.darkRed,
  S9.black,
  S9.roof,
  S9.lining,
];

export function s9Part(
  id: string,
  shapes: Part['shapes'],
  parent = 'engine',
  origin: Vec3 = point(),
): Part {
  return {
    id: `s9:${id}`,
    parent: `s9:${parent}`,
    origin,
    shapes: shapes.map((s) =>
      !s.material && PAINTED.includes(s.color)
        ? { ...s, material: 'locomotivePaint' }
        : s,
    ),
  };
}
