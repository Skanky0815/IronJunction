import { bayGreen } from './bay-express';
import { point as p } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { outline } from './bay-express-lining';
const green = bayGreen,
  cream = 0xe6dfc9;
const arch = (x: number, y: number) =>
  p(x, y, 3.8 + 0.328 * Math.sqrt(Math.max(0, 1 - (y / 1.12) ** 2)));
function cap(x: number) {
  return Array.from({ length: 12 }, (_, i) => {
    const a = (1.12 * (i - 6)) / 6,
      b = (1.12 * (i - 5)) / 6;
    return surface(
      [p(x, a, 3.73), p(x, b, 3.73), arch(x, b), arch(x, a)],
      green,
    );
  });
}
function skylights(x: number) {
  return [-0.75, -0.25, 0.25, 0.75].map((y) => {
    const a = y - 0.22,
      b = y + 0.22;
    const top = (u: number) => p(x, u, arch(x, u).z - 0.055);
    return surface(
      [p(x, a, 3.775), p(x, b, 3.775), top(b), top(a)],
      0x293331,
      'litGlass',
    );
  });
}
export function lookout(end: number) {
  const left = -end,
    right = left + 2.83;
  return [
    box(left, -1.11, 3.55, 2.83, 2.22, 0.25, green, 'coachPaint'),
    ...cap(left),
    ...cap(right),
    ...skylights(left - 0.008),
    ...skylights(right + 0.008),
    ...Array.from({ length: 12 }, (_, i) => {
      const a = (1.12 * (i - 6)) / 6,
        b = (1.12 * (i - 5)) / 6;
      return surface(
        [
          arch(left - 0.06, a),
          arch(right + 0.06, a),
          arch(right + 0.06, b),
          arch(left - 0.06, b),
        ],
        cream,
        'coachRoof',
      );
    }),
    ...[-3.6, -0.6, 2.4, 5.6].flatMap((x) => [
      tube(p(x, 0, 3.68), p(x, 0, 3.78), 0.065, 0xbfb8a4),
      tube(p(x, 0, 3.78), p(x, 0, 3.815), 0.093, cream),
    ]),
  ];
}
export function windowBars(x: number, y: number, horizontal: boolean) {
  const at = y + Math.sign(y) * 0.032;
  const bar = (a: number, b: number, c: number, d: number) =>
    tube(p(x + a, at, b), p(x + c, at, d), 0.012, 0x3e403c);
  return horizontal
    ? Array.from({ length: 8 }, (_, i) =>
        bar(-0.24, 2.4 + i * 0.089, 0.24, 2.4 + i * 0.089),
      )
    : [-0.14, 0, 0.14].map((u) => bar(u, 2.36, u, 3.09));
}
export function serviceDoor(y: number) {
  return [
    box(-6.87, -1.54, 1.31, 0.77, 0.04, 2.01, 0x262b27),
    box(-6.87 + 0.025, -1.55, 1.34, 0.72, 0.03, 1.94, green, 'coachPaint'),
    ...outline(y - 0.052, -6.8, -6.16, 1.4, 3.23, 0.035),
    tube(p(-6.3, -1.586, 1.87), p(-6.3, -1.586, 2.08), 0.018, 0xd4b571),
    box(-6.85, -1.62, 0.92, 0.79, 0.28, 0.066, 0x292d28),
  ];
}

export function doorLining(y: number) {
  const path = [
    [-0.7, 1.56],
    [-0.53, 1.39],
    [0.53, 1.39],
    [0.7, 1.56],
    [0.7, 2.99],
    [0.53, 3.16],
    [-0.53, 3.16],
    [-0.7, 2.99],
  ];
  return path.flatMap(([x, z], i) => {
    const [u, h] = path[(i + 1) % path.length];
    const at = (a: number, b: number, k: number) =>
      p(a * (1 - 0.027 * k), y, b + (2.275 - b) * 0.023 * k);
    const corner = (j: number) =>
      p(Math.sign(path[j][0]) * 0.84, y, j < 4 ? 1.295 : 3.2);
    const edge = [at(x, z, 0), at(u, h, 0), corner((i + 1) % 8)];
    if (i % 2) edge.push(corner(i));
    return [
      surface(edge, 0x121414),
      surface([at(x, z, 0), at(u, h, 0), at(u, h, 1), at(x, z, 1)], 0xfafaf5),
    ];
  });
}
