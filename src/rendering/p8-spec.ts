import { P8_LENGTH, P8_TENDER_RISE } from '../shared/p8-geometry';
import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
import { G81 } from './g81-spec';
const leadingCenter = 6.12 + 1.07 / 2;
const middleAxle = 1.7;
export const P8 = {
  ...G81,
  length: P8_LENGTH,
  nominalLength: 18.585,
  frontExtension: 0.25,
  front: 8.8925,
  rear: -8.6425,
  joint: -2.35,
  bunkerRear: -7.35,
  bunkerFront: -3.35,
  coalRear: -7.32,
  coalFront: -3.41,
  radius: 0.875,
  drivingSpokePairs: 9,
  axles: [-0.9, middleAxle, (middleAxle + leadingCenter - 1.1) / 2 + 0.18],
  smokeboxRear: 6.12,
  cylinderRear: 6.12,
  gearShift: 0.92,
  tenderRise: P8_TENDER_RISE,
  leadingCenter,
  leading: [leadingCenter - 1.1, leadingCenter + 1.1],
  tenderAxles: [-7.95, -6.15, -4.75, -2.95],
  tenderBogieCenters: [-7.05, -3.85],
  boilerZ: 2.67,
  boilerRadius: 0.81,
  deckZ: 1.74,
  frameRear: -2.05,
  cabShortening: ((0.56 - 0.2) * 1.8) / 2.05,
  cabRear: -2.05,
  cabFront: -0.25 - ((0.56 - 0.2) * 1.8) / 2.05,
  cabFloorZ: 1.81,
};
export function p8Part(
  id: string,
  shapes: Part['shapes'],
  parent = 'engine',
  origin: Vec3 = point(),
): Part {
  return {
    id: `p8:${id}`,
    parent: `p8:${parent}`,
    origin,
    shapes: shapes.map((s) =>
      !s.material &&
      [
        P8.green,
        P8.greenLight,
        P8.red,
        P8.darkRed,
        P8.black,
        P8.roof,
        P8.lining,
      ].includes(s.color)
        ? { ...s, material: 'locomotivePaint' }
        : s,
    ),
  };
}
