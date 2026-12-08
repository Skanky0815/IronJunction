import { LOCO_PAINT } from './loco-paint';
import { G81_LENGTH } from '../shared/g81-geometry';
import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
const radius = 0.675;
const cylinderRear = 6.82;
const rearAxle = 0.5;
const frontAxle = cylinderRear - radius - 0.12;
const axles = Array.from(
  { length: 4 },
  (_, i) => rearAxle + (i * (frontAxle - rearAxle)) / 3,
);
const tenderDoorEdge = -3.14;
const tenderRadius = 0.5;
const tenderAxles = [-4.005, -2.1, 0].map(
  (offset) => tenderDoorEdge - tenderRadius + offset,
);
export const G81 = {
  ...LOCO_PAINT,
  length: G81_LENGTH,
  front: 8.495,
  rear: -8.495,
  joint: -2.63,
  axles,
  radius,
  cylinderRear,
  tenderAxles,
  tenderDoorEdge,
  tenderRadius,
  tenderTankRear: tenderAxles[0] - tenderRadius,
  tenderDeckZ: 2.5,
  boilerZ: 2.5,
  boilerRadius: 0.86,
  deckZ: 1.53,
  cabRear: -2.3,
  cabFront: -0.25,
  cabFloorZ: 1.23,
  steel: 0xb1b5a4,
  gearSteel: LOCO_PAINT.motion,
  brass: 0xbba46a,
  glass: 0x829c9e,
  lining: 0x975e53,
};
export const g81Part = (
  id: string,
  shapes: Part['shapes'],
  parent = 'engine',
  origin: Vec3 = point(),
): Part => ({
  id: `g81:${id}`,
  parent: `g81:${parent}`,
  origin,
  shapes: shapes.map((s) =>
    !s.material &&
    [
      G81.green,
      G81.greenLight,
      G81.red,
      G81.darkRed,
      G81.black,
      G81.roof,
      G81.lining,
    ].includes(s.color)
      ? { ...s, material: 'locomotivePaint' }
      : s,
  ),
});
