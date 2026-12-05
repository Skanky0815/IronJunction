import { T3_GEOMETRY } from '../shared/t3-geometry';
import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';

export const T3 = {
  ...T3_GEOMETRY,
  referenceLength: 8.591,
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
export const T3_CAB = {
  floorZ: 1.46,
  stepY: 1.42,
  stepDepth: 0.12,
  rear: T3.frameRear,
  front: -1.8,
  doorRear: T3.frameRear + 0.645,
  doorFront: T3.frameRear + 1.425,
  center: (T3.frameRear - 1.8) / 2,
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
