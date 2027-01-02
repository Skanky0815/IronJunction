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
const at = (x: number, y: number, inset = 0) => p(x, y, roofZ(y) - inset);
export function gables(
  e: number,
  l: number,
  half: number,
  a: number,
  b: number,
) {
  const end = e * l,
    wall = e * half;
  return [
    surface(
      [at(end, a), at(end, b), at(end, b, 0.06), at(end, a, 0.06)],
      roofPaint,
    ),
    ...(end === wall
      ? []
      : [
          surface(
            [
              at(wall, a, 0.045),
              at(wall, b, 0.045),
              at(end, b, 0.045),
              at(end, a, 0.045),
            ],
            roofPaint,
          ),
        ]),
    gableWall(wall, a, b),
  ];
}

export function roofStrips(
  l: number,
  half: number,
  rear = half,
  cabinHalfWidth = 0,
) {
  const edge = (i: number) =>
    cabinHalfWidth && Math.abs(i) === 3
      ? Math.sign(i) * cabinHalfWidth
      : i * 0.2;
  return Array.from({ length: 16 }, (_, i) => {
    const a = edge(i - 8),
      b = edge(i - 7);
    const inset =
      cabinHalfWidth > 0 && a >= -cabinHalfWidth && b <= cabinHalfWidth;
    const end = cabinHalfWidth ? half : l;
    return [
      surface([at(-l, a), at(end, a), at(end, b), at(-l, b)], roofPaint),
      ...gables(-1, l, rear, a, b),
      ...(inset ? [] : gables(1, end, half, a, b)),
    ];
  }).flat();
}

function gableWall(wall: number, a: number, b: number) {
  return surface(
    [
      at(wall, a, 0.025),
      at(wall, b, 0.025),
      p(wall, b, 3.12),
      p(wall, a, 3.12),
    ],
    green,
  );
}
