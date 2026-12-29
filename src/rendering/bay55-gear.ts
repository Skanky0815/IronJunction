import { BAY55 as g } from '../shared/bay55-geometry';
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
  type Bogies,
} from './s36-gear';
import { BAVARIAN_LOCO_PAINT } from './bavarian-loco-paint';
import { s36Paint } from './s36-paint';
import { T11_MOTION } from './t11-kinematics';
import { tenderAnchors, bogieTender } from './p35n-gear';
const paint = s36Paint('green');
const drive = {
  ...T11_MOTION,
  axles: g.drive.slice(1, 4),
  radius: g.radius,
  pivotX: 5.88,
  pivotZ: 1.28,
  connectingLength: 3.14,
  eccentricLength: 2.45,
  combinationLength: 1.23,
  slideZ: 1.34,
  unionZ: 0.66,
  pistonZ: 0.84,
};
export const bay55Lamp = (end: number, k: number) =>
  end < 0 ? p(-9.154, k * 0.815, 2.06) : p(8.872, k * 0.936, 1.609);
const radius = (x: number) => (x < g.joint ? 0.503 : g.radius);
const pivot = (x: number) =>
  x < g.tenderCenter ? g.rear : x < g.joint ? g.front : x;
const profile = {
  g,
  drive,
  lamp: bay55Lamp,
  radius,
  pivot,
  pivots: [g.rear, g.front],
};
export const bay55Anchors = (phase: number, chassis: boolean, m: Bogies) =>
  tenderAnchors(profile, phase, chassis, m);

function cylinders(s: number) {
  const y = s * g.cylinder.y,
    c = g.cylinder.x;
  const inner = (dx: number) => p(c + dx, s * 0.32, 1.63);
  const barrel = (z: number, r: number) => [
    tube(p(c - 0.5, y, z), p(c + 0.5, y, z), r, paint.body),
    ...sides.map((k) =>
      tube(p(c + 0.5 * k, y, z), p(c + 0.562 * k, y, z), r + 0.012, black),
    ),
  ];
  return part('cylinder:' + s, [
    ...barrel(drive.pistonZ, 0.397),
    ...barrel(drive.slideZ, 0.212),
    box(c - 0.49, y - 0.39, 0.83, 0.98, 0.78, 0.5, paint.body),
    tube(p(c + 0.56, y, 0.84), p(c + 0.61, y, 0.84), 0.315, paint.frame),
    tube(p(c + 0.61, y, 0.84), p(c + 1.01, y, 0.84), 0.091, black),
    tube(inner(0.29), inner(0.9), 0.261, black),
    tube(inner(0.9), inner(0.96), 0.197, steel),
    tube(inner(0.96), inner(1.04), 0.109, black),
    tube(inner(1.04), inner(1.39), 0.063, BAVARIAN_LOCO_PAINT.rim),
    tube(inner(1.39), inner(1.43), 0.071, black),
    ...[0.614, 1.05].map((z) =>
      box(6.01, y - 0.065, z, 1.28, 0.13, 0.057, steel),
    ),
    tube(p(5.9, y, 2.06), p(6.11, y, 1.08), 0.049, black),
  ]);
}
function rearFrame(s: number) {
  const y = s * 0.59;
  const tank = (x: number) => p(x, s * 0.95, 0.94);
  return [
    box(-2.39, y - 0.055, 0.69, 0.34, 0.11, 0.39, paint.frameShadow),
    box(-1.09, y - 0.055, 0.69, 0.25, 0.11, 0.39, paint.frame),
    tube(p(-2.1, y, 1.08), p(-1.04, y, 0.62), 0.068, paint.frame),
    tube(p(-1.04, y, 0.62), p(-0.22, y, 1.16), 0.068, paint.frame),
    tube(tank(-1.86), tank(-0.36), 0.215, black),
    ...[-1.71, -0.56].map((x) =>
      tube(tank(x), tank(x + 0.068), 0.229, paint.frame),
    ),
  ];
}
function frame(s: number) {
  const y = s * 0.59;
  return part('frame:' + s, [
    ...rearFrame(s),
    box(-2.44, y - 0.05, 1.04, 11.48, 0.1, 0.25, paint.frameShadow),
    box(-2.44, y - 0.05, 0.56, 11.48, 0.1, 0.14, paint.frame),
    ...g.drive.flatMap((x) => [
      box(x - 0.15, y - 0.063, 0.57, 0.3, 0.126, 0.59, paint.frame),
      box(x - 0.41, s * 0.86 - 0.05, 1.32, 0.82, 0.1, 0.068, black),
    ]),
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
    tube(p(8.65, y, 1.06), p(8.88, s * 0.73, 0.12), 0.056, black),
  ]);
}
function engine(phase: number) {
  return [
    ...ends(1, paint, g.half),
    part('chassis', [
      box(-1.46, -0.53, 0.61, 1.27, 1.06, 0.68, black),
      box(-2.5, -0.85, 1.28, 2.65, 1.7, 0.28, black),
      box(8.23, -1.38, 1.23, 0.83, 2.76, 0.075, black),
      box(8.79, -0.83, 0.125, 0.156, 1.66, 0.135, black),
      box(7.17, -0.73, 1.28, 1.29, 1.46, 0.86, black),
      ...[-0.18, 1.22, 2.72, 4.32, 5.82].map((x) =>
        box(x, -0.7, 1.26, 0.15, 1.4, 0.74, black),
      ),
    ]),
    ...sides.flatMap((s) => [
      frame(s),
      motion(s, phase, paint.groove, drive, g.cylinder.x, g.drive),
      cylinders(s),
    ]),
  ];
}
export function bay55Gear(phase: number, m: Bogies, unit?: S36Unit) {
  return [
    ...(unit === 'tender' ? [] : engine(phase)),
    ...(unit === 'engine' ? [] : bogieTender(m, g)),
    ...g.axles
      .filter((x) => !unit || x < g.joint === (unit === 'tender'))
      .flatMap((x) =>
        turn(wheels(x, phase, paint, radius(x), drive), pivot(x), m),
      ),
  ];
}
