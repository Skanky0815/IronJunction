import { point as p } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T11, t11Part } from './t11-spec';
import { cityLayouts } from './t11-layout';
import { T11_MOTION } from './t11-kinematics';
import { t11CrossheadGuide, T11_CROSSHEAD } from './t11-crosshead';
const g = cityLayouts.t10;
const { black, green, red, darkRed } = T11;
export const t10Pivot = p((g.bogieRear + g.leadingAxle) / 2, 0, 0.93);
export const t10Drive = {
  ...T11_MOTION,
  axles: g.axles,
  radius: g.radius,
  pistonZ: g.radius,
  unionZ: 0.835,
  slideZ: 1.415,
  connectingLength: 3.28,
  pivotX: 0.45,
  pivotZ: 1.33,
  eccentricLength: 2.08,
  combinationLength: 1.39,
};
export const t10Guide = {
  ...T11_CROSSHEAD,
  rear: 0.94,
  front: 2.48,
  bottom: 1.055,
  top: 1.155,
  piston: 0.755,
  deck: 1.75,
};
export function t10Truck() {
  const { x } = t10Pivot;
  return t11Part('leading-truck', [
    tube(p(x, 0, 0.56), p(x, 0, 1.1), 0.19, darkRed),
    box(x - 0.18, -0.6, 0.58, 0.36, 1.2, 0.16, red),
    ...[-1, 1].map((s) =>
      box(
        g.bogieRear - 0.24,
        s * 0.55 - 0.065,
        0.43,
        g.leadingAxle - g.bogieRear + 0.48,
        0.13,
        0.29,
        red,
      ),
    ),
    ...[g.leadingAxle, g.bogieRear].flatMap((a) => [
      tube(p(a, -0.86, 0.5), p(a, 0.86, 0.5), 0.07, darkRed),
      ...[-1, 1].flatMap((s) => [
        box(a - 0.17, s * 0.55 - 0.09, 0.36, 0.34, 0.18, 0.32, darkRed),
        box(a - 0.38, s * 0.55 - 0.06, 0.71, 0.76, 0.12, 0.11, red),
      ]),
    ]),
  ]);
}
export function t10Gear(s: number) {
  const at = (x: number, z = g.radius) => p(x, s * 1.12, z);
  const { pivotX: x, pivotZ: z } = t10Drive;
  return [
    cylinder(s),
    t11Part('piston-tail:' + s, [
      tube(at(3.41), at(3.56), 0.134, black),
      tube(at(3.54), at(4), 0.054, black),
    ]),
    t11Part('crosshead-guide:' + s, t11CrossheadGuide(s, t10Guide)),
    t11Part('motion-bracket:' + s, [
      tube(at(x, z), p(x, s * 1.25, z), 0.075, red),
      tube(at(x, z), at(x - 0.17, 1.8), 0.061, red),
      tube(at(x, z), at(x + 0.24, 1.8), 0.061, red),
      tube(at(x, 1.77), at(x, 2.24), 0.038, red),
    ]),
  ];
}

function cylinder(s: number) {
  const y = s * 1.12;
  const at = (x: number, z = g.radius) => p(x, y, z);
  return t11Part('cylinder:' + s, [
    tube(at(2.43), at(3.38), 0.408, green),
    ...[2.39, 3.35].map((x) => tube(at(x), at(x + 0.066), 0.417, black)),
    box(2.45, y - 0.401, g.radius, 0.9, 0.802, 0.47, green),
    tube(at(2.4, 1.355), at(3.39, 1.355), 0.19, black),
    box(2.48, y - 0.33, 1.48, 0.84, 0.66, 0.43, green),
    box(2.45, y - 0.35, 1.9, 0.9, 0.7, 0.039, black),
    tube(p(2.9, s * 1.51, 1.115), p(2.9, s * 1.563, 1.115), 0.09, green),
    tube(at(2.29, 1.415), at(2.48, 1.415), 0.086, black),
    tube(at(2.3), at(2.44), 0.114, black),
    tube(at(3.38), at(3.426), 0.34, black),
  ]);
}
export function t10Cranks(s: number, pins: ReturnType<typeof p>[]) {
  return pins.flatMap(({ x, z }, i) => [
    tube(p(g.axles[i], s * 0.92, g.radius), p(x, s * 0.92, z), 0.095, red),
    tube(p(x, s * 0.865, z), p(x, s * 1.045, z), 0.084, darkRed),
    tube(
      p(x, s * 1.14, z),
      p(x, s * (i === 1 ? 1.21 : 1.17), z),
      0.059,
      T11.gearSteel,
    ),
  ]);
}
