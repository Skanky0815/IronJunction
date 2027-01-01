import { nmKeys } from './saxon-n';
import { saxA8Keys } from './saxon-a8';
export const stairKeys: string[] = [
  ...nmKeys,
  'nm276',
  'gk372',
  'esslingen',
  'bierwagen',
  'feld7249',
  'vcab',
  ...saxA8Keys,
];
export const firstStep = {
  x: 4.44,
  y: 1.3,
  z: 1.32,
  width: 0.61,
  thickness: 0.055,
};
export const shift = -0.8;
export function cabStairStand(side: number, frame = 4.3) {
  const { x, y, z, width, thickness } = firstStep;
  return {
    x: x + shift + width / 2 + 0.085 + (frame - 4.3),
    y: side * y,
    z: z + thickness,
  };
}
