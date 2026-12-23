import { point as p } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { cityLayouts } from './t11-layout';
import { T11 as c, t11Part } from './t11-spec';
import { extrude } from './t11-tank-body';
import { T11_CROSSHEAD } from './t11-crosshead';
import { T11_MOTION } from './t11-kinematics';

export const mainzMotion = {
  ...T11_MOTION,
  axles: cityLayouts.t92.axles,
  radius: 0.675,
  pistonZ: 0.675,
  unionZ: 0.635,
  slideZ: 1.225,
  pivotZ: 1.07,
  pivotX: 0.59,
  eccentricLength: 1.33,
  combinationLength: 1.15,
};
export const mainzGuide = {
  ...T11_CROSSHEAD,
  bottom: 0.855,
  top: 0.935,
  piston: 0.555,
  deck: 1.525,
  front: 2.08,
};
export function mainzCylinder(s: number) {
  const y = s * 1.12,
    at = (x: number) => p(x, y, mainzMotion.pistonZ);
  return [
    tube(at(2.05), at(2.88), 0.315, c.green),
    ...[2.02, 2.85].map((x) => tube(at(x), at(x + 0.065), 0.338, c.black)),
    tube(at(1.95), at(2.025), 0.12, c.black),
    ...slideChest(y),
    tube(p(1.99, y, 1.225), p(2.2, y, 1.225), 0.066, c.black),
    box(2.28, y - 0.19, 1.32, 0.33, 0.38, 0.21, c.darkRed),
  ];
}
function slideChest(y: number) {
  return [
    ...extrude(
      [
        [2.24, 0.78],
        [2.78, 0.88],
        [2.69, 1.37],
        [2.13, 1.27],
      ],
      y - 0.31,
      0.62,
      c.green,
    ),
    ...extrude(
      [
        [2.12, 1.26],
        [2.7, 1.36],
        [2.69, 1.41],
        [2.11, 1.31],
      ],
      y - 0.33,
      0.66,
      c.black,
    ),
  ];
}
function guard(s: number) {
  const at = (i: number, r: number, y: number) => {
    const a = ((i - 6) * Math.PI) / 18;
    return p(
      cityLayouts.t92.leadingAxle + Math.sin(a) * r,
      s * y,
      c.leadingRadius + Math.cos(a) * r,
    );
  };
  const section = (i: number, r: number, y: number, u: number, v: number) =>
    surface(
      [at(i, r, y), at(i + 1, r, y), at(i + 1, u, v), at(i, u, v)],
      c.red,
    );
  return t11Part(
    'leading-guard:' + s,
    Array.from({ length: 12 }, (_, i) => [
      section(i, 0.69, 0.96, 0.4, 0.96),
      tube(at(i, 0.69, 0.96), at(i + 1, 0.69, 0.96), 0.012, c.darkRed),
      section(i, 0.69, 0.54, 0.69, 0.96),
      section(i, 0.4, 0.96, 0.4, 0.935),
    ]).flat(),
  );
}
function reservoir(s: number) {
  const y = s * 0.99;
  const at = (x: number) => p(x, y, 0.715);
  return t11Part('rear-reservoir:' + s, [
    tube(at(-4.52), at(-3.85), 0.155, c.red),
    ...[-4.55, -3.85].map((x) => tube(at(x), at(x + 0.03), 0.134, c.darkRed)),
    ...[-4.42, -3.99].flatMap((x) => [
      tube(at(x), at(x + 0.04), 0.165, c.darkRed),
      box(x, y - 0.06, 0.83, 0.04, 0.12, 0.11, c.darkRed),
    ]),
  ]);
}
export function mainzChassis() {
  return [-1, 1].flatMap((s) => [guard(s), reservoir(s)]);
}
