import { point as p } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { G3 as c } from './g3-spec';
import { sidePrism } from './g3-shapes';

export function passageSteps(s: number) {
  const y = s * 1.35;
  return [
    box(-2.81, y - 0.045, 0.97, 0.56, 0.09, 0.13, c.red),
    box(-2.8, y - 0.04, 1.37, 0.55, 0.08, 0.07, c.red),
    box(-2.81, y - 0.04, 1.1, 0.07, 0.08, 0.27, c.red),
    box(-2.41, y - 0.04, 1.1, 0.16, 0.08, 0.27, c.red),
    ...[1, -1].flatMap((d) => gusset(s, d)),
    ...[-2.53, -2.235].map((x) =>
      box(x - 0.015, y - 0.018, 0.32, 0.03, 0.036, 1.14, c.red),
    ),
    ...[0.32, 0.68, 1.04].flatMap((z) => [
      box(-2.61, y - 0.136, z, 0.45, 0.272, 0.035, c.black),
      box(-2.61, y + s * 0.13 - 0.012, z - 0.01, 0.45, 0.024, 0.026, c.red),
    ]),
    box(-2.71, y - 0.119, 0.73, 0.47, 0.17, 0.265, c.red),
    ...[-2.65, -2.43].map((x) =>
      box(x, y + s * 0.058 - 0.012, 0.835, 0.154, 0.024, 0.049, c.brass),
    ),
    tube(p(-2.79, y, 0.93), p(-2.57, y, 0.62), 0.031, c.red),
    tube(p(-2.57, y, 0.62), p(-2.17, y, 0.62), 0.031, c.red),
  ];
}

function gusset(s: number, d: number) {
  const x = -2.575 + d * 0.165,
    y = s * 1.35;
  return [-1, 1].flatMap((t) =>
    sidePrism(
      [
        [x, 1.235],
        [x, 1.235 + t * 0.135],
        [x - d * 0.09, 1.235 + t * 0.135],
        [x - d * 0.026, 1.235 + t * 0.094],
      ],
      y - 0.04,
      y + 0.04,
      c.red,
    ),
  );
}

export function tenderPassage(s: number, compound: boolean) {
  const y = s * 1.32;
  return [
    box(-2.81, Math.min(0, y), 1.425, 0.63, 1.32, 0.062, c.red),
    box(-2.81, Math.min(0, y), 1.487, 0.63, 1.32, 0.027, c.black),
    box(-2.81, y - 0.038, 1.514, 0.185, 0.076, 1.09, c.green),
    box(-2.623, s * 1.26 - 0.029, 1.515, 0.24, 0.058, 1.049, c.greenLight),
    box(-2.38, s * 1.2 - 0.027, 1.59, 0.195, 0.054, 0.966, c.green),
    ...(compound
      ? []
      : [
          tube(
            p(-2.612, s * 1.36, 1.54),
            p(-2.612, s * 1.36, 2.588),
            0.021,
            c.steel,
          ),
          ...[1.555, 2.56].map((z) =>
            tube(p(-2.66, y, z), p(-2.612, s * 1.36, z), 0.023, c.black),
          ),
        ]),
    box(-2.81, s * 0.99 - 0.046, 1.005, 0.09, 0.092, 0.42, c.darkRed),
    tube(p(-2.27, s * 0.94, 1.415), p(-2.14, s * 0.94, 1.08), 0.035, c.black),
  ];
}
