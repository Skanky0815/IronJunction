import { G34H as g } from '../shared/g34h-geometry';
import type { S36Unit } from '../shared/s36-geometry';
import { point as p } from './modular/assembly';
import { box, tube } from './platform-primitives';
import {
  part,
  sides,
  black,
  steel,
  ends,
  motion,
  turn,
  wheels,
  runningFrame,
  type Bogies,
} from './s36-gear';
import { s36Paint } from './s36-paint';
import { T11_MOTION } from './t11-kinematics';
import { tenderAnchors } from './p35n-gear';
const paint = s36Paint('green');
const drive = {
  ...T11_MOTION,
  axles: g.drive,
  radius: g.radius,
  pivotX: 4,
  pivotZ: 1.2,
  connectingLength: 2.67,
  eccentricLength: 2.13,
  combinationLength: 1.1,
  slideZ: 1.29,
  unionZ: 0.6,
  pistonZ: 0.8,
};
export const g34hLamp = (end: number, k: number) =>
  end < 0 ? p(-8.234, k * 0.815, 2.06) : p(7.952, k * 0.936, 1.609);
const radius = (x: number) =>
  x < g.joint ? 0.503 : x === g.leading ? 0.475 : g.radius;
const profile = {
  g,
  drive,
  lamp: g34hLamp,
  radius,
  pivot: (x: number) => x,
  pivots: [g.leading],
};
export const g34hAnchors = (phase: number, chassis: boolean, m: Bogies) =>
  tenderAnchors(profile, phase, chassis, m);

function cylinder(s: number) {
  const y = s * g.cylinder.y,
    c = g.cylinder.x;
  const barrel = (z: number, r: number) => [
    tube(p(c - 0.46, y, z), p(c + 0.46, y, z), r, paint.body),
    ...sides.map((k) =>
      tube(
        p(c + 0.46 * k, y, z),
        p(c + 0.52 * k, y, z),
        r + 0.012,
        paint.frame,
      ),
    ),
  ];
  return part('cylinder:' + s, [
    box(c - 0.44, y - 0.37, 0.57, 0.88, 0.74, 0.72, paint.body),
    ...barrel(drive.pistonZ, 0.365),
    ...barrel(drive.slideZ, 0.189),
    box(c - 0.46, y - 0.35, 0.8, 0.92, 0.7, 0.49, paint.body),
    tube(p(c + 0.52, y, 0.8), p(c + 0.59, y, 0.8), 0.302, paint.body),
    tube(p(c + 0.59, y, 0.8), p(c + 0.86, y, 0.8), 0.091, paint.frame),
    ...[0.58, 1.01].map((z) =>
      box(3.95, y - 0.07, z, 1.12, 0.14, 0.054, steel),
    ),
    tube(p(4.08, y, 1.96), p(4.16, y, 1.04), 0.048, black),
  ]);
}
function frame(s: number) {
  const y = s * 0.59;
  return part('frame:' + s, [
    box(-2.44, y - 0.06, 0.91, 10.53, 0.12, 0.38, paint.frameShadow),
    box(-2.44, y - 0.06, 0.57, 10.53, 0.12, 0.14, paint.frame),
    ...g.drive.map((x) =>
      box(x - 0.14, y - 0.075, 0.59, 0.28, 0.15, 0.61, paint.frame),
    ),
    ...[0.39, 0.75, 1.11, 1.47].map((z) =>
      box(g.frontStep.x - 0.29, s * 1.46 - 0.155, z, 0.58, 0.31, 0.055, black),
    ),
    ...[-0.24, 0.24].map((d) =>
      tube(
        p(g.frontStep.x + d, s * 1.35, 0.38),
        p(g.frontStep.x + d, s * 1.35, 1.62),
        0.03,
        black,
      ),
    ),
    tube(p(7.76, y, 1.06), p(7.97, s * 0.73, 0.12), 0.056, black),
  ]);
}
function engine(phase: number, m: Bogies) {
  return [
    ...ends(1, paint, g.half),
    ...runningFrame(g.leading, m, paint, 0),
    part('chassis', [
      box(-2.5, -0.85, 1.28, 2.65, 1.7, 0.28, black),
      box(6.6, -1.38, 1.23, 1.52, 2.76, 0.075, black),
      box(7.89, -0.83, 0.125, 0.156, 1.66, 0.135, black),
      box(5.62, -0.73, 1.28, 1.14, 1.46, 0.86, black),
      ...[0.72, 2.81, 4.76].map((x) =>
        box(x, -0.7, 1.26, 0.15, 1.4, 0.8, black),
      ),
    ]),
    ...sides.flatMap((s) => [
      frame(s),
      motion(s, phase, paint.groove, drive, g.cylinder.x),
      cylinder(s),
    ]),
  ];
}
function suspension(s: number) {
  return g.axles
    .filter((x) => x < g.joint)
    .flatMap((x) => [
      box(x - 0.17, s * 0.95 - 0.09, 0.4, 0.34, 0.18, 0.48, paint.frameShadow),
      tube(p(x, s * 0.89, 0.503), p(x, s * 1.085, 0.503), 0.135, black),
      ...[0.72, 0.78, 0.84].map((z, i) =>
        box(
          x - 0.5 - i * 0.07,
          s * 1.04 - 0.046,
          z,
          1 + i * 0.14,
          0.092,
          0.047,
          black,
        ),
      ),
    ]);
}
function tender() {
  return [
    ...ends(-1, paint, g.half),
    part('tender-frame', [
      box(-8.12, -0.72, 1.01, 5.28, 1.44, 0.25, black),
      box(-2.85, -0.24, 1.04, 0.57, 0.48, 0.12, black),
      ...sides.flatMap((s) => [
        box(-8.09, s * 0.95 - 0.075, 0.76, 5.12, 0.15, 0.38, paint.frame),
        ...suspension(s),
      ]),
    ]),
  ];
}
export function g34hGear(phase: number, m: Bogies, unit?: S36Unit) {
  return [
    ...(unit === 'tender' ? [] : engine(phase, m)),
    ...(unit === 'engine' ? [] : tender()),
    ...g.axles
      .filter((x) => !unit || x < g.joint === (unit === 'tender'))
      .flatMap((x) => turn(wheels(x, phase, paint, radius(x), drive), x, m)),
  ];
}
