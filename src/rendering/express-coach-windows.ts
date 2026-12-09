import { box, tube, surface } from './platform-primitives';
import { point } from './modular/assembly';
import { WAGON_GLASS_ALPHA } from './wagon-glass';
export function expressWindow(
  x: number,
  width: number,
  side: number,
  frosted = false,
  face = 1.515,
) {
  const y = side * face;
  const glass = [
    point(x - width / 2, y + side * 0.04, 2.18),
    point(x + width / 2, y + side * 0.04, 2.18),
    point(x + width / 2, y + side * 0.04, 3.11),
    point(x - width / 2, y + side * 0.04, 3.11),
  ];
  return [
    ...windowReveal(x, width, y, side),
    {
      ...surface(
        side > 0 ? glass.toReversed() : glass,
        frosted ? 0xb6bdb5 : 0x829694,
        frosted ? undefined : 'litGlass',
      ),
      alpha: frosted ? 1 : WAGON_GLASS_ALPHA,
    },
    ...windowFrame(x, width, side, y),
  ];
}
function windowFrame(x: number, width: number, side: number, y: number) {
  return [
    ...[-1, 1].map((s) =>
      tube(
        point(x + (s * width) / 2, y + side * 0.065, 2.18),
        point(x + (s * width) / 2, y + side * 0.065, 3.11),
        0.018,
        0x99805b,
      ),
    ),
    ...[2.17, 3.11].map((z) =>
      tube(
        point(x - width / 2, y + side * 0.065, z),
        point(x + width / 2, y + side * 0.065, z),
        0.018,
        0x99805b,
      ),
    ),
    box(
      x - width / 2,
      y + side * 0.06 - 0.012,
      2.95,
      width,
      0.024,
      0.027,
      0x554838,
    ),
  ];
}

function windowReveal(x: number, width: number, y: number, side: number) {
  return [
    ...[-1, 1].map((s) =>
      box(
        x + (s * width) / 2 - (s < 0 ? 0.045 : 0),
        y - (side > 0 ? 0.12 : 0.04),
        2.13,
        0.045,
        0.16,
        1.04,
        0x554838,
      ),
    ),
    ...[2.13, 3.11].map((z) =>
      box(
        x - width / 2 - 0.045,
        y - (side > 0 ? 0.12 : 0.04),
        z,
        width + 0.09,
        0.16,
        z < 3 ? 0.05 : 0.06,
        0x554838,
      ),
    ),
  ];
}
