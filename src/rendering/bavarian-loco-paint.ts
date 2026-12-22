import { BAVARIAN_LINING } from './bavarian-lining';
import { LOCO_PAINT } from './loco-paint';
import type { Part } from './modular/assembly';

export const BAVARIAN_LOCO_PAINT = {
  black: LOCO_PAINT.black,
  roof: LOCO_PAINT.roof,
  red: LOCO_PAINT.red,
  darkRed: LOCO_PAINT.darkRed,
  green: 0x39452e,
  shadow: 0x283121,
  draftGreen: 0x203f32,
  lining: BAVARIAN_LINING,
  gold: 0xd4a752,
  lettering: 0xefcc80,
  steel: 0x928e81,
  iron: 0x343638,
  rim: 0x555754,
  glass: 0x829c9e,
  wood: 0x735237,
  gauge: 0xe9dfbd,
  lamp: 0xdedbc8,
  coal: 0x212324,
  coalLight: 0x292a2b,
};

const { black, red, darkRed, green, shadow, draftGreen } = BAVARIAN_LOCO_PAINT;
export const bavarianEnamel = new Set([
  black,
  red,
  darkRed,
  green,
  shadow,
  draftGreen,
]);
export function paintedBavarianShapes(shapes: Part['shapes']): Part['shapes'] {
  return shapes.map((q) =>
    !q.material && bavarianEnamel.has(q.color)
      ? { ...q, material: 'locomotivePaint' }
      : q,
  );
}
