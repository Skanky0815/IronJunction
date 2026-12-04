import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';

const FRAME_REAR = -3.6455,
  FRAME_FRONT = 3.3555;
export const T3 = {
  referenceLength: 8.591,
  frameRear: FRAME_REAR,
  frameFront: FRAME_FRONT,
  center: -(FRAME_FRONT + FRAME_REAR) / 2,
  length: FRAME_FRONT - FRAME_REAR + 1.3,
  axles: [-1.6, -0.15, 1.4],
  radius: 0.55,
  boilerZ: 2.12,
  green: 0x62694e,
  greenLight: 0x7d8261,
  red: 0xb15b43,
  darkRed: 0x824035,
  black: 0x353a34,
  steel: 0xb1b5a4,
  gearSteel: 0xc4c8c9,
  brass: 0xbba46a,
  glass: 0x829c9e,
};
export const t3Part = (
  id: string,
  shapes: Part['shapes'],
  origin: Vec3 = point(),
): Part => ({
  id: `t3:${id}`,
  parent: 't3',
  origin,
  shapes: shapes.map((s) =>
    !s.material &&
    [T3.green, T3.greenLight, T3.red, T3.darkRed, T3.black].includes(s.color)
      ? { ...s, material: 'locomotivePaint' }
      : s,
  ),
});
