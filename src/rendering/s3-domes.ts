import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { uprightRevolve } from './g3-shapes';
import { G3 as c, g3Part } from './g3-spec';
export function chimney(x: number) {
  return [
    ...uprightRevolve(
      x,
      0,
      [
        [2.91, 0.338],
        [3.02, 0.246],
        [3.2, 0.206],
        [3.23, 0.237],
        [3.27, 0.21],
        [4.14, 0.254],
        [4.16, 0.27],
        [4.2, 0.27],
        [4.2, 0.206],
        [4.05, 0.206],
      ],
      c.black,
    ),
  ];
}
export function dome(x: number) {
  return [
    ...uprightRevolve(
      x,
      0,
      [
        [2.81, 0.49],
        [2.98, 0.402],
        [3.8, 0.402],
        [3.87, 0.36],
        [3.96, 0.21],
        [3.98, 0.06],
      ],
      c.green,
    ),
  ];
}
export function s3Pump() {
  return g3Part('pump', [
    box(5.48, 0.61, 1.86, 0.38, 0.45, 0.071, c.black),
    ...[1.92, 2.29].map((z) =>
      tube(point(5.7, 0.98, z), point(5.7, 0.98, z + 0.31), 0.125, c.black),
    ),
    ...[1.93, 2.2, 2.32, 2.6].map((z) =>
      tube(point(5.7, 0.98, z), point(5.7, 0.98, z + 0.03), 0.145, c.black),
    ),
  ]);
}
export function bracket(s: number) {
  return [
    box(-3.01, s * 1.327 - 0.027, 3.33, 2.74, 0.054, 0.084, c.green),
    tube(
      point(-2.03, s * 1.32, 3.02),
      point(-2.56, s * 1.32, 3.355),
      0.045,
      c.green,
    ),
  ];
}
