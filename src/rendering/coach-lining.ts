import { point } from './modular/assembly';
import { surface } from './platform-primitives';

export function lining(
  y: number,
  x: number,
  z: number,
  width: number,
  height: number,
  color: number,
) {
  const corners = [
    point(x, y, z),
    point(x + width, y, z),
    point(x + width, y, z + height),
    point(x, y, z + height),
  ];
  return surface(y > 0 ? corners.reverse() : corners, color);
}

export function windowLining(
  y: number,
  x: number,
  width: number,
  color: number,
) {
  const left = x - width / 2 - 0.066,
    right = x + width / 2 + 0.066;
  return [
    ...[left, right].map((a) =>
      lining(y, a - 0.006, 2.117, 0.012, 1.065, color),
    ),
    ...[2.105, 3.182].map((z) =>
      lining(y, left - 0.006, z, right - left + 0.012, 0.012, color),
    ),
  ];
}
