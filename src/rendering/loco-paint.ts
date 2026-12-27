import type { Part } from './modular/assembly';

const shade = (color: number, factor: number) =>
  [16, 8, 0].reduce(
    (out, shift) =>
      out |
      (Math.min(255, Math.round(((color >> shift) & 255) * factor)) << shift),
    0,
  );

const body = 0x39352a,
  chassis = 0x66332b,
  black = 0x0e0e10;

export const LOCO_PAINT = {
  green: body,
  greenLight: shade(body, 1.35),
  red: chassis,
  darkRed: shade(chassis, 0.8),
  black,
  roof: black,
  motion: 0x3a3123,
};

export const saxonSteel = 0x908679;

export function bareSaxonSteel(shape: Part['shapes'][number]) {
  return shape.color === LOCO_PAINT.motion
    ? { ...shape, color: saxonSteel }
    : shape;
}
