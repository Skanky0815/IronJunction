import { G71 } from '../shared/g9-geometry';
import { G81 as c } from './g81-spec';
import { point as p } from './modular/assembly';
import { box, surface } from './platform-primitives';
import { sidePrism } from './g3-shapes';
export function g71Frame(compound: boolean) {
  return [
    box(-1.04, -1.23, 1.08, 1.785, 2.46, 0.115, c.red),
    box(6.56, -0.92, 1.15, 2.015, 1.84, 0.04, c.black),
    box(8.15, -0.76, 0.29, 0.12, 1.52, 0.095, c.red),
    ...[-1, 1].flatMap((s) => side(s, compound)),
  ];
}
function side(s: number, compound: boolean) {
  const y = s * 0.55;
  return [
    box(-1.04, y - 0.065, 0.88, 9.52, 0.13, 0.27, c.red),
    box(7.7, y - 0.065, 0.35, 0.72, 0.13, 0.55, c.red),
    box(8.16, s * 0.73 - 0.04, 0.14, 0.12, 0.08, 0.84, c.red),
    ...boards(s, compound),
    ...[2.34, 3.8, 5.27].flatMap((x) => [
      box(x - 0.057, y - 0.15, 1.15, 0.114, 0.24, 0.31, c.red),
      box(x - 0.115, y - 0.24, 1.43, 0.23, 0.26, 0.115, c.darkRed),
    ]),
    ...G71.drivers.flatMap((x, i) => {
      const from = i ? G71.drivers[i - 1] + 0.41 : 0.745;
      return [
        box(x - 0.22, y - 0.09, 0.43, 0.44, 0.18, 0.5, c.darkRed),
        box(x - 0.43, y - 0.1, 1.02, 0.86, 0.2, 0.11, c.red),
        box(from, s * 0.73 - 0.19, 1.15, x - 0.41 - from, 0.38, 0.04, c.black),
        ...arch(x, s),
      ];
    }),
    box(6.454, s * 0.73 - 0.19, 1.15, 0.106, 0.38, 0.04, c.black),
  ];
}
function arch(x: number, s: number) {
  const profile = Array.from({ length: 11 }, (_, i): [number, number] => {
    const dx = (i - 5) * 0.082;
    return [x + dx, 0.625 + Math.sqrt(0.69 ** 2 - dx ** 2)];
  });
  return sidePrism(profile, s * 0.64, s * 0.935, c.green);
}
export function apron(s: number) {
  const triangle = (x: number) => [
    p(x, s * 0.8, 2.09),
    p(x, s * 1.13, 1.19),
    p(x, s * 0.47, 1.19),
  ];
  const a = triangle(6.97),
    b = triangle(7.53);
  return [
    surface(a, c.black),
    surface([...b].reverse(), c.black),
    ...a.map((v, i) =>
      surface([v, b[i], b[(i + 1) % 3], a[(i + 1) % 3]], c.black),
    ),
  ];
}
function boards(s: number, compound: boolean) {
  const y = s * 1.14 - 0.22;
  const strip = (x: number, end: number) => [
    box(x, y, 1.125, end - x, 0.44, 0.049, c.red),
    box(x, y, 1.174, end - x, 0.44, 0.016, c.black),
  ];
  if (!compound || s > 0) return strip(0.745, 8.575);
  return [
    ...strip(0.745, 6.72),
    ...strip(7.7, 8.575),
    box(6.72, y, 1.12, 0.98, 0.44, 0.027, c.black),
    ...sidePrism(
      [
        [6.72, 1.14],
        [6.79, 1.255],
        [7.63, 1.3],
        [7.7, 1.14],
      ],
      -1.36,
      -0.92,
      c.black,
    ),
  ];
}
