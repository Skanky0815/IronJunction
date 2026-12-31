import { flatRod } from './flat-rod';
import { sideBoards } from './loco-running-boards';
import { DXI } from '../shared/dxi-geometry';
import {
  BAVARIAN_LOCO_PAINT as c,
  paintedBavarianShapes,
} from './bavarian-loco-paint';
import {
  point as p,
  transform,
  type Part,
  type Vec3,
} from './modular/assembly';
import { box, tube } from './platform-primitives';
import { t3BufferBeam } from './t3-buffer-beam';
import { t11Wheel } from './t11-wheel';
import { t11Phase, circleJoint, combination } from './t11-kinematics';
import { LOCO_PAINT } from './loco-paint';
import { COUPLING_PIN_Z, COUPLING_PIVOT_INSET } from './screw-coupling-model';
import { lampShapes } from './loco-lamp-shapes';

export const sides = [-1, 1],
  radius = DXI.radius,
  half = DXI.length / 2;
const axles = [2.32, 0.57, -0.53],
  rear = DXI.rear;
const { black, green, steel, iron } = c;
export function part(id: string, shapes: Part['shapes'], origin = p()): Part {
  return {
    id: 'dxi:' + id,
    parent: 'dxi',
    shapes: paintedBavarianShapes(shapes),
    origin,
  };
}
function wheel(x: number, s: number, phase: number) {
  const driven = x !== rear,
    r = driven ? radius : 0.4;
  return t11Wheel(
    x,
    r,
    s,
    driven,
    (phase * radius) / r,
    true,
    x === axles[1],
  ).map((q) =>
    part(
      q.id.slice(4),
      q.shapes.map((a) => ({
        ...a,
        color: a.color === LOCO_PAINT.motion ? steel : green,
      })),
      q.origin,
    ),
  );
}
function pin(x: number, s: number, phase: number) {
  const a = t11Phase(s, phase);
  return p(x + 0.254 * Math.cos(a), s * 0.975, radius + 0.254 * Math.sin(a));
}
function cross(s: number, phase: number) {
  const b = pin(axles[1], s, phase);
  return p(b.x + Math.sqrt(1.95 ** 2 - (b.z - 0.595) ** 2), s * 1.1, 0.595);
}
function rods(s: number, phase: number) {
  const pins = axles.map((x) => pin(x, s, phase)),
    b = pins[1],
    h = cross(s, phase);
  return part('rods:' + s, [
    flatRod(pins[0], pins[2], 0.04, steel),
    flatRod({ ...b, y: h.y }, h, 0.052, steel),
    tube(h, p(h.x + 0.8, h.y, h.z), 0.029, steel),
    box(h.x - 0.086, h.y - 0.059, h.z - 0.071, 0.172, 0.118, 0.155, iron),
    ...pins.flatMap((j, i) => {
      const tip = s * (i === 1 ? 1.17 : 1.04);
      return [
        flatRod(
          p(axles[i], s * 0.886, radius),
          { ...j, y: s * 0.886 },
          0.066,
          green,
        ),
        tube({ ...j, y: s * 0.86 }, { ...j, y: tip }, 0.072, steel),
        tube({ ...j, y: tip }, { ...j, y: tip + s * 0.018 }, 0.034, black),
      ];
    }),
  ]);
}
export function dxiValve(s: number, phase: number) {
  const a = t11Phase(s, phase),
    y = s * 1.19;
  const eccentric = p(
    axles[1] - 0.105 * Math.sin(a),
    y,
    radius + 0.105 * Math.cos(a),
  );
  const pivot = p(1.89, y, 1.19);
  const bottom = circleJoint(pivot, 0.42, eccentric, 1.34, false);
  const joint = p(
    pivot.x + (bottom.x - pivot.x) * 0.45,
    y,
    pivot.z + (bottom.z - pivot.z) * 0.45,
  );
  const head = cross(s, phase);
  const union = p(head.x - 0.38, y, 0.43);
  return {
    eccentric,
    pivot,
    bottom,
    joint,
    union,
    ...combination(joint, union, { slideZ: 0.98, combinationLength: 0.9 }),
  };
}
function valve(s: number, phase: number) {
  const b = pin(axles[1], s, phase),
    h = cross(s, phase);
  const v = dxiValve(s, phase),
    y = v.slide.y;
  return part('rods:valve:' + s, [
    flatRod({ ...b, y: s * 1.17 }, v.eccentric, 0.028, iron),
    flatRod(v.eccentric, v.bottom, 0.021, steel),
    flatRod(v.bottom, v.pivot, 0.033, iron),
    flatRod(v.joint, v.upper, 0.021, steel),
    tube(v.slide, p(v.slide.x + 0.45, y, v.slide.z), 0.026, steel),
    flatRod({ ...h, y: s * 1.14 }, v.union, 0.026, iron),
    flatRod(v.union, v.lower, 0.021, steel),
    flatRod(v.lower, v.upper, 0.023, steel),
    ...Object.values(v).map((j) =>
      tube(
        { ...j, y: y - s * 0.034 },
        { ...j, y: y + s * 0.034 },
        0.036,
        steel,
      ),
    ),
  ]);
}
function cylinder(s: number) {
  const y = s * 1.1;
  return part('cylinder:' + s, [
    tube(p(3, y, 0.595), p(3.69, y, 0.595), 0.285, green),
    ...[3, 3.68].map((x) =>
      tube(p(x - 0.028, y, 0.595), p(x + 0.028, y, 0.595), 0.299, black),
    ),
    tube(p(3.7, y, 0.595), p(3.79, y, 0.595), 0.146, iron),
    box(3, y - 0.21, 0.78, 0.69, 0.42, 0.33, green),
    tube(p(3.35, y, 1.09), p(3.35, s * 0.47, 1.13), 0.1, black),
    box(3.08, y - 0.17, 0.78, 0.56, 0.34, 0.47, green),
    tube(p(2.05, y, 0.716), p(3.11, y, 0.716), 0.037, iron),
    tube(p(2.05, y, 0.716), p(1.96, y, 1.21), 0.032, black),
  ]);
}
function steps(s: number, end: number) {
  const x = DXI.step(end).x,
    y = s * 1.36;
  return part('steps:' + end + ':' + s, [
    ...sides.map((k) =>
      tube(p(x + k * 0.253, y, 1.26), p(x + k * 0.253, y, 0.382), 0.021, black),
    ),
    ...[0.36, 0.66, 0.96].map((z) =>
      box(x - 0.28, y - 0.118, z, 0.56, 0.236, 0.043, black, 'iron'),
    ),
  ]);
}
function frame(s: number) {
  const y = s * 0.594;
  return part('frame:' + s, [
    box(-3.96, y - 0.05, 0.81, 7.92, 0.1, 0.38, green),
    box(-3.95, y - 0.05, 0.34, 2.04, 0.1, 0.48, c.shadow),
    box(-1.07, y - 0.05, 0.34, 1.64, 0.1, 0.48, c.shadow),
    box(-1.91, y - 0.05, 0.34, 0.84, 0.1, 0.14, green),
    box(-1.92, y - 0.076, 0.56, 0.86, 0.152, 0.124, iron),
    ...[-1.85, -1.13].map((x) =>
      box(x - 0.043, y - 0.088, 0.47, 0.086, 0.176, 0.35, green),
    ),
    tube(p(-2.07, s * 0.938, 0.764), p(-2.07, y, 0.764), 0.024, black),
    tube(p(-2.57, s * 0.938, 1.16), p(-2.57, s * 0.938, 0.764), 0.024, black),
    tube(p(-2.57, s * 0.938, 0.764), p(-2.07, s * 0.938, 0.764), 0.024, black),
    box(2.35, y - 0.05, 0.32, 1.6, 0.1, 0.49, c.shadow),
    tube(p(-3.76, s * 0.75, 0.63), p(-3.25, s * 0.75, 0.63), 0.205, black),
    tube(p(3.9, y, 0.92), p(4.08, y, 0.096), 0.042, black),
    tube(p(-3.9, y, 0.92), p(-4.08, y, 0.096), 0.042, black),
    ...axles.map((x) =>
      box(x - 0.36, s * 0.79 - 0.058, 1.03, 0.72, 0.116, 0.103, iron),
    ),
  ]);
}
function beam(s: number) {
  return part(
    'beam:' + s,
    t3BufferBeam(s).shapes.map((q) => ({
      ...q,
      color: q.color === LOCO_PAINT.red ? green : q.color,
    })),
    p(s * (half - 0.65)),
  );
}
const lampX = (s: number) => (s > 0 ? 3.94 : bunkerRear - 0.09);
export type TrailingPose = { x: number; y: number; yaw: number };
export const straightRear = { x: rear, y: 0, yaw: 0 };
function trailing(phase: number, pose: TrailingPose) {
  const axle = part(
    'trailing',
    [tube(p(0, -0.86, 0.4), p(0, 0.86, 0.4), 0.071, black)],
    p(pose.x, pose.y),
  );
  return [
    { ...axle, yaw: pose.yaw },
    ...sides.flatMap((s) =>
      wheel(rear, s, phase).map((q) => ({
        ...q,
        parent: axle.id,
        origin: p(),
      })),
    ),
  ];
}
export function chassis(phase: number, pose = straightRear) {
  return [
    part('deck', [
      ...sideBoards(
        box(-4.07, -1.31, 1.18, 8.14, 2.62, 0.092, black, 'cabMetal'),
        0.5,
        -1.55,
        2.65,
      ),
      ...axles.map((x) =>
        tube(p(x, -0.86, radius), p(x, 0.86, radius), 0.071, black),
      ),
    ]),
    ...trailing(phase, pose),
    ...sides.flatMap((s) => [
      beam(s),
      part('lamp:' + s, lampShapes(lampX(s), 1.27)),
      frame(s),
      cylinder(s),
      steps(s, 1),
      steps(s, -1),
      ...axles.flatMap((x) => wheel(x, s, phase)),
      rods(s, phase),
      valve(s, phase),
    ]),
  ];
}
export const { sand, water, bunkerRear, coalHinge, coalDepth, coal } = DXI;
export const hinge = p(3.86, 0.525, 2.09);
export const topLamp = p(3.635, 0, 2.91),
  rearLamp = p(bunkerRear - 0.185, 0, coalHinge.z);
export const entryHinge = (s: number) => p(-3.207, s * 1.263, 1.335);
export function dxiAnchors(phase = 0, pose = straightRear) {
  const a: Record<string, Vec3> = {
    'lamp:top': topLamp,
    'lamp:-1:0': rearLamp,
    'tail:-1:0': rearLamp,
    'light:-1:0': p(rearLamp.x - 0.135, 0, rearLamp.z),
    'light:top': p(3.77, 0, 2.91),
    chimney: DXI.chimney,
    sand,
    coal,
    'hatch:coal': coalHinge,
    'hatch:sand': p(sand.x - 0.22, 0, sand.z),
    'hinge:smokebox': hinge,
    'crew:driver': p(-2.91, 0.96, 1.32),
    'crew:driver-rest': p(-2.49, 1.3, 2.36),
    'crew:fireman': p(-2.98, -0.96, 1.32),
    'steam:valve': DXI.valve,
    'motion:drive-axle': p(axles[1], 0, radius),
    'axle:3': p(pose.x, pose.y, 0.4),
  };
  for (const s of sides) {
    endAnchors(a, s, phase);
    a['wheel:3:' + s] = transform(
      p(0, s * 0.7175),
      p(pose.x, pose.y),
      pose.yaw,
    );
  }
  return a;
}
function endAnchors(a: Record<string, Vec3>, s: number, phase: number) {
  a['coupling:' + s] = p(s * (half - COUPLING_PIVOT_INSET), 0, COUPLING_PIN_Z);
  a['couplingTrigger:' + s] = p(s * half, 0, COUPLING_PIN_Z);
  a['shunter:' + s] = { ...DXI.step(s), y: s * DXI.step(s).y };
  a['water:' + s] = water(s);
  a['hatch:water:' + s] = p(0.84, s * 0.99, water(s).z);
  a['steam:' + s] = { ...DXI.cylinder, y: s * DXI.cylinder.y };
  a['door:hinge:' + s] = entryHinge(s);
  a['cross:' + s] = cross(s, phase);

  axles.forEach((x, i) => {
    a['axle:' + i] = p(x, 0, radius);
    a['wheel:' + i + ':' + s] = p(x, s * 0.7175);
    a['pin:' + i + ':' + s] = pin(x, s, phase);
  });
  for (const k of sides) {
    a['step:' + s + ':' + k] = { ...DXI.step(s), y: k * DXI.step(s).y };
    a['buffer:' + s + ':' + k] = p(s * half, k * 0.875, 1.04);
    a['lamp:' + s + ':' + k] = a['tail:' + s + ':' + k] = p(
      lampX(s),
      k * 0.95,
      1.64,
    );
    a['light:' + s + ':' + k] = p(lampX(s) + s * 0.105, k * 0.95, 1.64);
  }
}
