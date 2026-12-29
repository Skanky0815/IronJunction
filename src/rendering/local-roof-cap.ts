import { bayGreen as green } from './bay-express';
import { surface, tube } from './platform-primitives';
import { point as p } from './modular/assembly';
const black = 0x202322,
  iron = 0x393e3b;
export function cap(x: number, lamp: boolean) {
  const h = lamp ? 0.26 : 0.154;
  return [
    tube(p(x, 0, 3.54), p(x, 0, 3.6), lamp ? 0.132 : 0.09, black),
    ...[0.61, 0.66, 0.71].map((z) =>
      tube(p(x, 0, 3 + z), p(x, 0, 3.021 + z), lamp ? 0.093 : 0.08, black),
    ),
    tube(p(x, 0, 3.59), p(x, 0, 3.56 + h), lamp ? 0.045 : 0.057, iron),
    tube(p(x, 0, 3.55 + h), p(x, 0, 3.6 + h), lamp ? 0.062 : 0.065, black),
  ];
}

export const roofPaint = 0xc0cbbd;
export const roofZ = (y: number) => 3.557 - 0.158 * y * y;
export function gables(
  e: number,
  l: number,
  half: number,
  a: number,
  b: number,
) {
  const at = (x: number, y: number) => p(x, y, roofZ(y));
  return [
    surface(
      [
        at(e * l, a),
        at(e * l, b),
        p(e * l, b, roofZ(b) - 0.06),
        p(e * l, a, roofZ(a) - 0.06),
      ],
      roofPaint,
    ),
    surface(
      [
        at(e * half, a),
        at(e * half, b),
        p(e * half, b, 3.12),
        p(e * half, a, 3.12),
      ],
      green,
    ),
  ];
}
