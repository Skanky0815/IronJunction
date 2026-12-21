import { T18 } from '../shared/t18-geometry';
import { point as p, type Vec3, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T11 as c, t11Part } from './t11-spec';
import { t11Wheel } from './t11-wheel';
import {
  t11CrankPin,
  t11Crosshead,
  t11ValveLink,
  T11_MOTION,
} from './t11-kinematics';
import { t11CrossheadShoe } from './t11-crosshead';

import { wagonCoupling } from './goods-wagon-coupling';
import { railGuards } from './p8-leading-bogie';
import { G81 } from './g81-spec';

export const sides = [-1, 1];
export const drive = {
  ...T11_MOTION,
  axles: [-2.05, 0, 2.05],
  radius: T18.radius,
  pivotX: 1.9,
  pivotZ: 1.17,
  connectingLength: 3.12,
  eccentricLength: 1.9,
  combinationLength: 1.52,
  slideZ: 1.34,
  unionZ: 0.78,
};
export function part(id: string, shapes: Part['shapes'], origin = p()): Part {
  return { ...t11Part(id, shapes, origin), id: 't18:' + id, parent: 't18' };
}
export function line(a: Vec3[], color: number, r = 0.019) {
  return a.slice(1).map((v, i) => tube(a[i], v, r, color));
}
export function lining(
  x: number,
  end: number,
  y: number,
  z: number,
  top: number,
) {
  const d = 0.109;
  return line(
    [
      [x + d, z],
      [end - d, z],
      [end, z + d],
      [end, top - d],
      [end - d, top],
      [x + d, top],
      [x, top - d],
      [x, z + d],
      [x + d, z],
    ].map(([u, v]) => p(u, y, v)),
    G81.lining,
    0.013,
  );
}
function wheel(x: number, phase: number) {
  const driven = drive.axles.includes(x),
    r = driven ? drive.radius : 0.5;
  return sides.flatMap((s) =>
    t11Wheel(x, r, s, driven, (phase * drive.radius) / r, true, x === 0).map(
      (w) => ({ ...w, id: w.id.replace('t11:', 't18:'), parent: 't18' }),
    ),
  );
}
function bogie(s: number, phase: number) {
  const x = s * T18.pivot;
  return [
    part('bogie:' + s, [
      box(x - 1.42, -0.57, 0.48, 2.84, 1.14, 0.33, c.darkRed),
      ...bogieSupport(x),
      ...sides.flatMap((k) => [
        tube(p(x + k * 1.1, -0.8, 0.5), p(x + k * 1.1, 0.8, 0.5), 0.09, c.red),
        box(x - 1.41, k * 0.61 - 0.045, 0.72, 2.82, 0.09, 0.26, c.red),
        tube(p(x, k * 0.56, 0.45), p(x, k * 0.73, 0.45), 0.18, c.darkRed),
        tube(
          p(x - 1.03, k * 0.64, 0.48),
          p(x + 1.03, k * 0.64, 0.48),
          0.055,
          c.red,
        ),
      ]),
    ]),
    ...sides.flatMap((k) => wheel(x + k * T18.halfWheelbase, phase)),
    guards(s),
  ];
}
function motion(s: number, phase: number) {
  const pins = drive.axles.map((x) => t11CrankPin(x, s, phase, drive)),
    head = t11Crosshead(s, phase, drive);
  const v = t11ValveLink(s, phase, drive),
    steel = c.gearSteel;
  return [
    part('rods:' + s, [
      ...line(pins, steel, 0.052),
      ...cranks(pins, s),
      ...pins.map((q, i) =>
        tube(
          p(q.x, s * (i === 1 ? 1.22 : 1.11), q.z),
          p(q.x, s * (i === 1 ? 1.24 : 1.13), q.z),
          0.041,
          c.greenLight,
        ),
      ),
      tube(p(pins[1].x, s * 1.14, pins[1].z), head, 0.066, steel),
      ...t11CrossheadShoe(head),
      tube(head, p(4.22, head.y, head.z), 0.05, steel),
    ]),
    valve(s, pins[1], head, v),
  ];
}
function cylinder(s: number) {
  const y = s * 1.14;
  return part('cylinder:' + s, [
    tube(p(4.14, y, 0.94), p(5.04, y, 0.94), 0.39, c.green),
    box(4.15, y - 0.35, 0.94, 0.88, 0.7, 0.53, c.green),
    ...[4.1, 5.01].map((x) =>
      tube(p(x, y, 0.94), p(x + 0.08, y, 0.94), 0.409, c.black),
    ),
    tube(p(5.08, y, 0.94), p(5.19, y, 0.94), 0.126, c.black),
    box(2.48, y - 0.09, 1.05, 1.69, 0.18, 0.07, c.motion),
    box(1.81, y - 0.045, 1.17, 0.18, 0.09, 0.34, c.red),
    ...lining(4.2, 4.98, s * 1.497, 0.96, 1.416),
  ]);
}
function guards(s: number): Part {
  return {
    ...part(
      'rail-guards:' + s,
      [...railGuards(), box(1.24, -0.84, 1.035, 0.14, 1.68, 0.105, c.red)],
      p(s * T18.pivot),
    ),
    yaw: s < 0 ? Math.PI : 0,
  };
}

function frontLadder(s: number) {
  const x = 6.18,
    y = s * 1.455;
  return part('front-ladder:' + s, [
    ...sides.map((k) =>
      box(x + k * 0.255 - 0.021, y - 0.044, 0.36, 0.042, 0.088, 1.15, c.red),
    ),
    ...[0.36, 0.74, 1.12].map((z) =>
      box(x - 0.3, y - 0.105, z, 0.6, 0.21, 0.055, c.red),
    ),
  ]);
}
function beam(s: number) {
  const x = 6.75 * s;
  return [
    part('beam:' + s, [
      s < 0
        ? box(-6.85, -1.48, 0.81, 0.18, 2.96, 0.66, c.red)
        : box(x - 0.08, -1.34, 0.81, 0.16, 2.68, 0.66, c.red),
      ...sides.flatMap((k) => buffers(s, k, x)),
    ]),
    part('coupler:' + s, wagonCoupling(), p(x + s * 0.08)),
  ];
}
function cabSteps(s: number) {
  const x = T18.shunter.x;
  const y = s * 1.46;
  return part('steps:' + x + ':' + s, [
    ...sides.map((k) =>
      tube(p(x + k * 0.21, y, 0.36), p(x + k * 0.21, y, 1.52), 0.027, c.red),
    ),
    ...[0.36, 0.74, 1.12].map((z) =>
      box(x - 0.25, y - 0.11, z, 0.5, 0.22, 0.048, c.red),
    ),
  ]);
}
export type BogiePose = { x: number; y: number; yaw: number };
export type Bogies = Record<number, BogiePose>;
function turnBogie(s: number, phase: number, pose?: BogiePose) {
  const parts = bogie(s, phase);
  if (!pose) return parts;
  const root = { ...part('pivot:' + s, [], p(pose.x, pose.y)), yaw: pose.yaw };
  return [
    root,
    ...parts.map((q) => ({
      ...q,
      parent: root.id,
      origin: { ...q.origin, x: q.origin.x - s * T18.pivot },
    })),
  ];
}
export function gear(phase: number, bogies?: Bogies) {
  return [
    part('frame', [
      box(-6.72, -0.57, 1.05, 13.44, 1.14, 0.42, c.darkRed),
      ...deck(1.47, 1.55, c.red),
      ...deck(1.55, 1.58, c.black),
      ...drive.axles.flatMap(axleBearings),
      ...sides.flatMap(reservoirBands),
      ...drive.axles.map((x) =>
        tube(p(x, -0.8, 0.825), p(x, 0.8, 0.825), 0.104, c.red),
      ),
      ...sides.map((s) =>
        tube(p(-4.97, s * 1.07, 1.24), p(-3.02, s * 1.07, 1.24), 0.176, c.red),
      ),
    ]),
    ...drive.axles.flatMap((x) => wheel(x, phase)),
    ...sides.flatMap((s) => [
      ...turnBogie(s, phase, bogies?.[s]),
      ...beam(s),
      cabSteps(s),
      frontLadder(s),
      cylinder(s),
      ...motion(s, phase),
    ]),
  ];
}

function cranks(pins: Vec3[], s: number) {
  const steel = c.gearSteel;
  return pins.flatMap((q, i) => [
    tube(
      p(drive.axles[i], s * 0.895, 0.825),
      p(q.x, s * 0.895, q.z),
      0.075,
      c.red,
    ),
    tube(
      p(q.x, s * 0.84, q.z),
      p(q.x, s * (i === 1 ? 1.22 : 1.11), q.z),
      0.085,
      steel,
    ),
  ]);
}

function valve(
  s: number,
  pin: Vec3,
  head: Vec3,
  v: ReturnType<typeof t11ValveLink>,
) {
  const y = s * 1.2,
    steel = c.gearSteel;
  return part('valve:' + s, [
    ...line(
      [
        p(pin.x, y, pin.z),
        v.eccentric,
        v.bottom,
        v.pivot,
        v.joint,
        v.upper,
        v.lower,
        v.union,
        head,
      ],
      steel,
      0.03,
    ),
    tube(v.slide, p(4.25, y, v.slide.z), 0.03, steel),
    ...Object.values(v).map((q) =>
      tube(p(q.x, y - 0.04, q.z), p(q.x, y + 0.04, q.z), 0.05, steel),
    ),
  ]);
}

function buffers(s: number, k: number, x: number) {
  const at = (dx: number) => p(x + s * dx, k * 0.875, 1.04);
  return [
    tube(at(0), at(0.36), 0.123, c.red),
    tube(at(0.36), at(0.6), 0.081, c.black),
    tube(at(0.6), at(0.65), 0.2, c.black),
  ];
}

function deck(z: number, top: number, color: number) {
  const h = top - z;
  return [
    box(-6.85, -0.64, z, 13.7, 1.28, h, color),
    ...sides.flatMap((s) => [
      box(-6.85, s * 1.22 - 0.28, z, 13.7, 0.56, h, color),
      ...[
        [-6.85, -2.61],
        [-1.49, -0.56],
        [0.56, 1.49],
        [2.61, 6.85],
      ].map(([a, b]) => box(a, s * 0.79 - 0.15, z, b - a, 0.3, h, color)),
    ]),
  ];
}

function bogieSupport(x: number) {
  return [
    tube(p(x, 0, 0.79), p(x, 0, 1.08), 0.34, c.black),
    ...sides.flatMap((k) => [
      box(x - 0.43, k * 0.52 - 0.065, 0.8, 0.86, 0.13, 0.275, c.darkRed),
      ...[-0.24, 0.24].map((offset) =>
        tube(
          p(x + offset, k * 0.63, 0.78),
          p(x + offset, k * 0.63, 1.1),
          0.072,
          c.red,
        ),
      ),
    ]),
  ];
}

function axleBearings(x: number) {
  return sides.map((s) =>
    box(x - 0.17, s * 0.51 - 0.093, 0.74, 0.34, 0.186, 0.33, c.darkRed),
  );
}
function reservoirBands(s: number) {
  return [-4.7, -3.29].flatMap((x) => [
    tube(
      p(x - 0.033, s * 1.07, 1.24),
      p(x + 0.033, s * 1.07, 1.24),
      0.186,
      c.darkRed,
    ),
    box(x - 0.033, s * 1.07 - 0.07, 1.4, 0.066, 0.14, 0.07, c.darkRed),
  ]);
}
