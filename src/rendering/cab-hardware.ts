import { point as p } from './modular/assembly';
import type { Vec3, Part } from './modular/assembly';
import { tube, surface } from './platform-primitives';

export const iron = 0x363e44,
  nickel = 0xb3b6b5,
  pipeSteel = 0x232b30,
  ebony = 0x1c2123,
  red = 0xe63821,
  blackened = 0x292f31;
export type Shapes = Part['shapes'];
export const axle = (
  x: number,
  y: number,
  z: number,
  r: number,
  d: number,
  color: number,
) => tube(p(x, y, z), p(x - d, y, z), r, color);
export const upright = (
  x: number,
  y: number,
  z: number,
  h: number,
  r: number,
  color: number,
) => tube(p(x, y, z), p(x, y, z + h), r, color);
export function pipe(path: Vec3[], r = 0.018, color = pipeSteel) {
  return path.slice(1).map((end, i) => tube(path[i], end, r, color));
}
export function ring(
  x: number,
  y: number,
  z: number,
  r: number,
  width: number,
  color: number,
  n = 24,
) {
  const at = (i: number, rad: number) =>
    p(
      x,
      y + rad * Math.sin((i * Math.PI * 2) / n),
      z + rad * Math.cos((i * Math.PI * 2) / n),
    );
  return Array.from({ length: n }, (_, i) =>
    surface(
      [at(i, r), at(i + 1, r), at(i + 1, r - width), at(i, r - width)],
      color,
    ),
  );
}
