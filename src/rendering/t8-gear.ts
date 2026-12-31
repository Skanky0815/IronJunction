import { flatRod } from './flat-rod';
import { point as p } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T11, t11Part } from './t11-spec';
import { cityLayouts } from './t11-layout';
import { mainzGuide, mainzMotion } from './t92-chassis';
import { t11CrossheadGuide } from './t11-crosshead';

const { red, darkRed, green, black } = T11;
const { axles, radius } = cityLayouts.t8;
const dx = axles[1] - mainzMotion.axles[1];
export const t8Drive = {
  ...mainzMotion,
  axles,
  radius,
  crankRadius: 0.3,
  pivotX: mainzMotion.pivotX + dx,
};
export const t8Guide = { ...mainzGuide, rear: 1.28, front: 2.41, deck: 1.485 };
export function t8AxleBoxes(s: number) {
  const y = s * 0.57;
  return [
    t11Part('suspension:' + s, [
      ...axles.flatMap((x) => [
        box(x - 0.155, y - 0.12, 0.52, 0.31, 0.24, 0.31, darkRed),
        ...leafSpring(x, y),
        box(x - 0.07, y - 0.09, 0.28, 0.14, 0.18, 0.26, red),
        box(x + 0.692, s * 0.79 - 0.06, 0.54, 0.075, 0.12, 0.26, black),
        tube(p(x + 0.74, s * 0.79, 0.65), p(x + 0.84, y, 1.34), 0.032, darkRed),
      ]),
      tube(
        p(axles[1] + 0.39, y, 0.375),
        p(axles[2] - 0.39, y, 0.375),
        0.042,
        red,
      ),
    ]),
    t11Part(
      'axle-guides:' + s,
      axles.flatMap((x) =>
        [-1, 1].flatMap((k) => [
          box(x + k * 0.2 - 0.04, y - 0.1, 0.45, 0.08, 0.2, 0.56, red),
          box(x + k * 0.39 - 0.03, y - 0.065, 0.36, 0.06, 0.13, 0.26, red),
        ]),
      ),
    ),
  ];
}
export function t8Gear(s: number) {
  const y = s * 1.12;
  const at = (x: number, z = radius) => p(x, y, z);
  const { pivotX: x, pivotZ: z } = t8Drive;
  return [
    t11Part('cylinder:' + s, [
      tube(at(2.4), at(3.28), 0.386, green),
      ...[2.37, 3.25].map((a) => tube(at(a), at(a + 0.063), 0.402, black)),
      box(2.43, y - 0.38, 0.68, 0.82, 0.76, 0.54, green),
      tube(at(2.39, 1.2), at(3.27, 1.2), 0.21, green),
      box(2.47, y - 0.22, 1.33, 0.72, 0.44, 0.155, green),
      tube(at(2.27, 1.225), at(2.42, 1.225), 0.13, black),
      tube(at(3.25, 1.2), at(3.42, 1.2), 0.15, black),
    ]),
    t11Part('piston-tail:' + s, [
      tube(at(3.31), at(3.35), 0.327, black),
      tube(at(3.35), at(3.5), 0.141, black),
      tube(at(3.48), at(3.54), 0.092, black),
      tube(at(3.5), at(3.85), 0.057, black),
    ]),
    t11Part('crosshead-guide:' + s, t11CrossheadGuide(s, t8Guide)),
    t11Part('motion-bracket:' + s, [
      box(x - 0.055, y - 0.05, z, 0.11, 0.1, 1.485 - z, red),
      tube(at(x, z), p(x, s * 1.25, z), 0.072, red),
    ]),
  ];
}

function leafSpring(x: number, y: number) {
  return [0, 1, 2].map((i) =>
    box(
      x - 0.43 + 0.07 * i,
      y - 0.085,
      0.37 - 0.042 * i,
      0.86 - 0.14 * i,
      0.17,
      0.038,
      darkRed,
    ),
  );
}

export function t8Cranks(side: number, pins: ReturnType<typeof p>[]) {
  const y = side * 0.92;
  return pins.flatMap(({ x, z }, i) => [
    flatRod(p(axles[i], y, radius), p(x, y, z), 0.085, red),
    tube(p(x, side * 0.87, z), p(x, side * 1.03, z), 0.071, darkRed),
    tube(
      p(x, side * 1.16, z),
      p(x, side * (i === 1 ? 1.22 : 1.18), z),
      0.048,
      T11.motion,
    ),
  ]);
}
