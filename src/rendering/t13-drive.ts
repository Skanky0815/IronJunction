import { flatRod } from './flat-rod';
import { lentzValves } from './t13-heater';
import { point as p } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T11 as c, t11Part as part } from './t11-spec';
import { t11Wheel } from './t11-wheel';
import { t11Frame } from './t11-frame';
import { t11Phase, combination, circleJoint } from './t11-kinematics';
import { flutedRod } from './p8-running-gear';
import { t13Layouts } from '../shared/t13-layout';
import { cylinderLining } from './prussian-tank-lining';
const { radius } = t13Layouts.t13;
const sides = [-1, 1];
export function unionDrive(rotation: number, moving: boolean, axles: number[]) {
  return sides.flatMap((s) => [
    ...axles.flatMap((x) =>
      t11Wheel(x, radius, s, true, rotation, !moving, x === axles[1]),
    ),
    ...rods(s, rotation, axles),
  ]);
}
function rods(s: number, rotation: number, axles: number[]) {
  const a = t11Phase(s, rotation),
    y = 1.14 * s;
  const pins = axles.map((x) =>
    p(x + 0.3 * Math.cos(a), s * 0.975, radius + 0.3 * Math.sin(a)),
  );
  const drive = { ...pins[1], y };
  const cross = p(
    drive.x + Math.sqrt(3.43 ** 2 - (0.74 - drive.z) ** 2),
    y,
    0.74,
  );
  return [
    coupling(s, pins),
    part('connecting-rod:' + s, [
      ...flutedRod(drive, cross, s, 0.055, c.motion),
      tube(
        { ...drive, y: s * 1.01 },
        { ...drive, y: s * 1.21 },
        0.089,
        c.motion,
      ),
      tube(cross, p(3.84, y, 0.74), 0.044, c.motion),
      box(cross.x - 0.13, y - 0.065, 0.66, 0.26, 0.13, 0.24, c.motion),
    ]),
    part('heusinger-gear:' + s, links(s, a, cross.x)),
  ];
}
function oscillator(s: number, a: number) {
  const at = (u: number, z: number) => p(u, s * 1.225, z);
  const eccentric = at(
    t13Layouts.t13.axles[1] - 0.17 * Math.sin(a),
    radius + 0.17 * Math.cos(a),
  );
  const pivot = at(1.38, 1.12),
    bottom = circleJoint(pivot, 0.4, eccentric, 2.06, false);
  const joint = at(
    pivot.x + (pivot.x - bottom.x) * 0.6,
    pivot.z + (pivot.z - bottom.z) * 0.6,
  );
  return { at, eccentric, pivot, bottom, joint };
}
function links(s: number, a: number, x: number) {
  const { at, eccentric, pivot, bottom, joint } = oscillator(s, a);
  const union = at(x - 0.14, 0.69);
  const { upper, lower, slide } = combination(joint, union, {
    slideZ: 1.245,
    combinationLength: 1.76,
  });
  const rods = [
    [
      at(
        t13Layouts.t13.axles[1] + 0.3 * Math.cos(a),
        radius + 0.3 * Math.sin(a),
      ),
      eccentric,
    ],
    [eccentric, bottom],
    [bottom, joint],
    [joint, upper],
    [upper, lower],
    [lower, union],
    [union, p(x, s * 1.14, 0.74)],
    [slide, at(3.88, slide.z)],
  ];
  return [
    ...rods.map(([u, v]) => flatRod(u, v, 0.026, c.motion)),
    ...[eccentric, bottom, joint, pivot, upper, lower, slide].map((q) =>
      tube({ ...q, y: s * 1.19 }, { ...q, y: s * 1.26 }, 0.048, c.motion),
    ),
  ];
}
export function unionFrame(axles: number[], hot: boolean, single = false) {
  return [
    ...t11Frame()
      .filter((q) => /^t11:(steps|buffer-beam):/.test(q.id))
      .map((q) => ({
        ...q,
        origin: p(q.id.includes('steps') ? -0.38 : Math.sign(q.origin.x) * 4.9),
      })),
    part('frame', [
      box(-4.96, -1.29, 0.87, 1.24, 2.58, 0.64, c.red),
      box(4.5, -1.27, 1.18, 0.48, 2.54, 0.035, c.black),
      box(4.46, -1.27, 1.18, 0.04, 2.54, 0.68, c.black),
      box(3.25, -0.54, 1.32, 1.24, 1.08, 0.55, c.black),
      ...axles.map((x) =>
        tube(p(x, -0.86, radius), p(x, 0.86, radius), 0.082, c.darkRed),
      ),
      ...sides.map((s) =>
        box(-4.9, s * 0.565 - 0.065, 0.63, 9.8, 0.13, 0.83, c.darkRed),
      ),
    ]),
    ...sides.flatMap((s) => [
      part('running-board:' + s, board(s)),
      part('cylinder:' + s, cylinder(s, hot, single)),
      part('suspension:' + s, suspension(s, axles)),
    ]),
  ];
}
function board(s: number) {
  const y = s > 0 ? 0.59 : -1.3;
  return [
    ...[
      [-4.95, 6.8, 1.56],
      [1.85, 2.65, 1.86],
    ].flatMap(([x, w, z]) => [
      box(x, y, z - 0.085, w, 0.71, 0.06, c.red),
      box(x, y, z - 0.025, w, 0.71, 0.025, c.black),
    ]),
    box(1.81, y, 1.535, 0.04, 0.71, 0.325, c.red),
    box(1.82, s * 0.665 - 0.075, 1.45, 2.64, 0.15, 0.34, c.darkRed),
    ...[-4.56, 4.59].map((x) =>
      box(x, s * 0.755 - 0.05, 0.095, 0.115, 0.1, 0.86, c.red),
    ),
    box(1.31, s * 1.17 - 0.065, 1.08, 0.14, 0.13, 0.42, c.darkRed),
  ];
}
function cylinder(s: number, hot: boolean, single: boolean) {
  const y = s * 1.14,
    at = (x: number) => p(x, y, 0.74);
  return [
    tube(at(3.74), at(4.52), hot ? 0.365 : 0.35, c.green),
    ...[3.69, 4.49].map((x) =>
      tube(at(x), at(x + 0.07), hot ? 0.38 : 0.365, c.black),
    ),
    tube(at(4.56), at(4.74), 0.095, c.black),
    box(3.76, y - 0.325, 0.7, 0.73, 0.65, 0.76, c.green),
    ...cylinderLining(3.81, 4.44, s * 1.475, 0.82, 1.39, single),
    ...(hot
      ? lentzValves(y)
      : [
          tube(p(3.68, y, 1.26), p(4.56, y, 1.26), 0.17, c.black),
          box(3.82, y - 0.23, 1.44, 0.58, 0.46, 0.34, c.black),
        ]),
    box(3.75, y - 0.34, 1.77, 0.76, 0.68, 0.055, c.red),
    ...[0.58, 0.91].map((z) =>
      box(2.19, y - 0.055, z, 1.56, 0.11, 0.056, c.motion),
    ),
    box(2.17, y - 0.045, 0.58, 0.08, 0.09, 1.22, c.darkRed),
  ];
}
function suspension(s: number, axles: number[]) {
  return axles.flatMap((x) => [
    box(x - 0.17, s * 0.59 - 0.1, 0.5, 0.34, 0.2, 0.3, c.red),
    ...[0, 1, 2].map((i) =>
      box(
        x - 0.4 + i * 0.06,
        s * 0.65 - 0.05,
        1.28 + i * 0.048,
        0.8 - i * 0.12,
        0.1,
        0.035,
        c.black,
      ),
    ),
    tube(
      p(x - 0.57, s * 0.88, 1.37),
      p(x - 0.68, s * 0.88, 0.56),
      0.031,
      c.red,
    ),
    box(x - 0.72, s * 0.78 - 0.065, 0.49, 0.082, 0.13, 0.27, c.black),
  ]);
}

function coupling(s: number, pins: ReturnType<typeof p>[]) {
  return part('coupling-rod:' + s, [
    ...pins
      .slice(1)
      .flatMap((b, i) => flutedRod(pins[i], b, s, 0.046, c.motion)),
    ...pins.map((b) =>
      tube({ ...b, y: s * 0.85 }, { ...b, y: s * 1.05 }, 0.078, c.motion),
    ),
  ]);
}
