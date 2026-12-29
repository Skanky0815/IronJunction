import { point as p } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T11, t11Part } from './t11-spec';
import { t11SmokeboxDoor } from './t11-smokebox-door';

import { cityLayouts } from './t11-layout';

const { black, red, darkRed, green, greenLight } = T11;
const sides = [-1, 1];
export function t14End(beam: number) {
  return t11Part('front-apron', [
    box(4.79, -0.75, 1.52, beam + 0.08 - 4.79, 1.5, 0.05, black),
    box(beam - 0.08, -1.29, 1.42, 0.16, 2.58, 0.1, red),
    box(beam - 0.08, -0.24, 1.18, 0.16, 0.48, 0.24, red),
    box(beam - 0.08, -0.8, 0.34, 0.16, 1.6, 0.13, red),
    box(beam - 0.08, -0.28, 0.47, 0.16, 0.56, 0.43, red),
    ...sides.flatMap((s) => [
      box(beam - 0.08, s * 0.945 - 0.345, 1.18, 0.16, 0.69, 0.24, red),
      box(beam - 0.08, s * 0.735 - 0.065, 0.47, 0.16, 0.13, 0.43, red),
      box(5.58, s * 0.59 - 0.06, 1.17, beam - 5.65, 0.12, 0.35, red),
      tube(
        p(beam + 0.09, s * 0.51, 1.02),
        p(beam + 0.22, s * 0.51, 0.58),
        0.035,
        black,
      ),
      tube(
        p(beam + 0.22, s * 0.51, 0.58),
        p(beam + 0.16, s * 0.38, 0.47),
        0.033,
        black,
      ),
      tube(p(5.42, s * 0.53, 1.56), p(5.56, s * 0.66, 2.19), 0.045, black),
    ]),
  ]);
}
export function t14Door() {
  const z = T11.boilerZ;
  const latch = (a: number, r: number) =>
    p(4.581, r * Math.cos(a), z + r * Math.sin(a));
  return t11Part(
    'smokebox-door',
    [
      ...t11SmokeboxDoor(1.055),
      ...Array.from({ length: 10 }, (_, i) => {
        const a = ((i + 0.5) * Math.PI) / 5;
        return tube(latch(a, 0.606), latch(a, 0.767), 0.028, black);
      }),
      ...sides.map((s) =>
        tube(p(4.601, s * 0.11, z), p(4.601, s * 0.53, z), 0.021, black),
      ),
    ],
    p(1.29, 0, cityLayouts.t14.boilerZ - z),
  );
}
function sideCover(s: number) {
  const at = (y: number) => p(3.95, s * y, 1.083);
  return [
    tube(at(1.5), at(1.53), 0.212, greenLight),
    tube(at(1.53), at(1.565), 0.18, green),
    tube(at(1.565), at(1.59), 0.137, green),
    ...[3.61, 4.29].map((x) =>
      tube(p(x, s * 1.5, 1.25), p(x, s * 1.554, 1.25), 0.05, greenLight),
    ),
  ];
}
export function cylinderCover(s: number, long = false) {
  const at = (x: number, z: number) => p(x, s * 1.12, z);
  return [
    tube(at(3.43, 0.83), at(4.46, 0.83), 0.396, green),
    box(3.49, s * 1.12 - 0.393, 0.83, 0.9, 0.786, 0.515, green),
    tube(at(3.44, 1.33), at(4.44, 1.33), 0.248, green),
    box(3.53, s * 1.12 - 0.28, 1.42, 0.81, 0.56, 0.435, black),
    ...[3.42, 4.41].flatMap((x) => [
      tube(at(x, 0.83), at(x + 0.065, 0.83), 0.408, black),
      tube(at(x, 1.33), at(x + 0.065, 1.33), 0.261, black),
    ]),
    tube(at(3.3, 1.33), at(4.57, 1.33), 0.168, black),
    tube(at(4.47, 0.83), at(4.52, 0.83), 0.303, black),
    tube(at(3.34, 0.83), at(3.46, 0.83), 0.11, black),
    ...(long
      ? sideCover(s)
      : [
          tube(
            p(3.95, s * 1.51, 1.083),
            p(3.95, s * 1.539, 1.083),
            0.097,
            greenLight,
          ),
        ]),
    ...cylinderBolts(s),
  ];
}
function cylinderBolts(s: number) {
  return [
    ...Array.from({ length: 10 }, (_, i) => {
      const a = (i * Math.PI) / 5;
      const bolt = (x: number) =>
        p(x, s * 1.12 + 0.351 * Math.cos(a), 0.83 + 0.351 * Math.sin(a));
      return tube(bolt(4.47), bolt(4.508), 0.023, black);
    }),
  ];
}
export function rearTank(beam: number) {
  return [
    box(-beam + 0.04, -1.28, 0.89, 1.5, 2.56, 0.57, red),
    tube(p(-5.4, -1.08, 0.62), p(-5.4, 1.08, 0.62), 0.23, darkRed),
    ...sides.flatMap((s) => [
      tube(p(-6.02, s * 0.88, 0.76), p(-4.92, s * 0.88, 0.76), 0.112, red),
      ...[-5.9, -5.03].map((x) =>
        box(x, s * 0.88 - 0.11, 0.62, 0.04, 0.22, 0.34, darkRed),
      ),
      box(-beam + 0.06, s * 1.283 - 0.018, 0.9, 1.48, 0.036, 0.04, darkRed),
    ]),
  ];
}
