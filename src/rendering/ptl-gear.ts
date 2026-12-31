import { flatRod } from './flat-rod';
import { PTL } from '../shared/ptl-geometry';
import {
  BAVARIAN_LOCO_PAINT as colors,
  paintedBavarianShapes,
} from './bavarian-loco-paint';
import { point as p, type Part, type Vec3 } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { t3BufferBeam } from './t3-buffer-beam';
import { t11Wheel } from './t11-wheel';
import { t11Phase } from './t11-kinematics';
import { LOCO_PAINT } from './loco-paint';

import { COUPLING_PIN_Z, COUPLING_PIVOT_INSET } from './screw-coupling-model';
export const { black } = colors;
export const paint = {
    body: colors.green,
    wheels: colors.green,
    frameShadow: colors.shadow,
  },
  sides = [-1, 1],
  axles = [-1.515, 1.685],
  radius = PTL.radius;
const steel = colors.steel,
  green = paint.body,
  blind = -0.12;
export function part(id: string, shapes: Part['shapes'], origin = p()): Part {
  return {
    id: 'ptl:' + id,
    parent: 'ptl',
    origin,
    shapes: paintedBavarianShapes(shapes),
  };
}
function pin(x: number, s: number, phase: number) {
  const a = t11Phase(s, phase);
  return p(x + 0.21 * Math.cos(a), s * 1.005, radius + 0.21 * Math.sin(a));
}
function cross(s: number, phase: number) {
  const b = pin(blind, s, phase);
  return p(b.x + Math.sqrt(1.76 ** 2 - (b.z - 0.62) ** 2), s * 1.09, 0.62);
}
function balance(s: number, phase: number) {
  const a = t11Phase(s, phase) + Math.PI;
  const tip = (d: number, r: number) =>
    p(blind + r * Math.cos(a + d), s * 0.956, radius + r * Math.sin(a + d));
  return Array.from({ length: 6 }, (_, i) => {
    const l = (i - 3) * 0.17,
      r = l + 0.17;
    return surface(
      [tip(l, 0.092), tip(r, 0.092), tip(r, 0.355), tip(l, 0.355)],
      green,
    );
  });
}
function gear(s: number, phase: number) {
  const b = pin(blind, s, phase),
    c = cross(s, phase);
  const joints = [...axles, blind].map((x) => pin(x, s, phase));
  return part('rods:' + s, [
    ...balance(s, phase),
    ...axles.map((x, i) =>
      flatRod(
        p(x, s * 0.876, radius),
        { ...joints[i], y: s * 0.876 },
        0.054,
        green,
      ),
    ),
    tube(p(blind, s * 0.89, radius), p(blind, s * 0.98, radius), 0.131, green),
    flatRod(p(blind, s * 0.96, radius), b, 0.077, green),
    flatRod(joints[0], joints[1], 0.044, steel),
    flatRod({ ...b, y: s * 1.09 }, c, 0.052, steel),
    tube(c, p(2.35, c.y, c.z), 0.029, steel),
    box(c.x - 0.092, c.y - 0.065, c.z - 0.068, 0.184, 0.13, 0.136, steel),
    ...jointCaps(joints, s),
  ]);
}
function jointCaps(joints: Vec3[], s: number) {
  return joints.flatMap((j, i) => [
    tube(
      { ...j, y: s * 0.85 },
      { ...j, y: s * (i === 2 ? 1.16 : 1.07) },
      0.073,
      steel,
    ),
    tube(
      { ...j, y: s * 1.065 },
      { ...j, y: s * (i === 2 ? 1.18 : 1.08) },
      0.039,
      black,
    ),
  ]);
}
function frame(s: number) {
  const y = s * 1.09;
  return part('frame:' + s, [
    box(-2.81, s * 0.61 - 0.045, 0.49, 5.62, 0.09, 0.69, paint.frameShadow),
    tube(p(2.24, y, 0.62), p(2.79, y, 0.62), 0.265, green),
    ...[2.225, 2.77].map((x) =>
      tube(p(x, y, 0.62), p(x + 0.046, y, 0.62), 0.286, black),
    ),
    tube(p(2.28, y, 0.95), p(2.72, y, 0.95), 0.11, black),
    tube(p(1.24, y, 0.733), p(2.28, y, 0.733), 0.024, steel),
    tube(p(1.27, y, 0.743), p(1.14, y, 1.14), 0.036, black),
    tube(p(-2.54, y, 0.71), p(-1.96, y, 0.71), 0.169, black),
    ...axles.flatMap((x) => [
      box(x - 0.52, s * 0.68 - 0.04, 1.012, 1.04, 0.08, 0.105, black),
      tube(
        p(x - 0.57, s * 0.73, 0.7),
        p(x - 0.48, s * 0.73, 0.29),
        0.045,
        black,
      ),
    ]),
  ]);
}
function wheels(s: number, phase: number) {
  return axles.flatMap((x) =>
    t11Wheel(x, radius, s, false, phase).map((q) =>
      part(
        q.id.slice(4),
        q.shapes.map((shape) => ({
          ...shape,
          color: shape.color === LOCO_PAINT.motion ? steel : paint.wheels,
        })),
        q.origin,
      ),
    ),
  );
}
export const noseWidth = 1.16;
function deck() {
  const layer = (z: number) => [
    p(-2.93, -noseWidth, z),
    p(-1.68, -1.34, z),
    p(1.02, -1.34, z),
    p(2.93, -noseWidth, z),
    p(2.93, noseWidth, z),
    p(1.02, 1.34, z),
    p(-1.68, 1.34, z),
    p(-2.93, noseWidth, z),
  ];
  const top = layer(1.264),
    base = layer(1.18);
  return [
    surface(top, black),
    surface(base, black),
    ...base.map((v, i) => {
      const next = (i + 1) % base.length;
      return surface([v, base[next], top[next], top[i]], black);
    }),
  ];
}
function beam(end: number) {
  return t3BufferBeam(end).shapes.map((q) => {
    if (q.kind === 'box' && q.size.y === 2.54)
      return box(
        -0.08,
        -noseWidth,
        0.9,
        0.16,
        2 * noseWidth,
        0.28,
        end > 0 ? black : green,
      );
    return { ...q, color: q.color === LOCO_PAINT.red ? green : q.color };
  });
}
export function chassis(phase: number) {
  return [
    part('deck', [
      ...[...axles, blind].map((x) =>
        tube(p(x, -0.92, radius), p(x, 0.92, radius), 0.072, black),
      ),
      ...deck(),
      box(-2.81, -0.6, 0.79, 5.62, 1.2, 0.39, green),
    ]),
    ...sides.flatMap((s) => [
      part('beam:' + s, beam(s), p(s * 2.852)),
      frame(s),
      ...wheels(s, phase),
      gear(s, phase),
    ]),
  ];
}
export function ptlAnchors(phase: number) {
  const a: Record<string, Vec3> = {
    chimney: PTL.chimney,
    coal: PTL.coal,
    sand: PTL.sand,
    'steam:valve': PTL.valve,
    'hatch:coal': PTL.coalHinge,
    'hatch:sand': PTL.sandHinge,
    'hinge:smokebox': PTL.doorHinge,
    'crew:driver': p(-1, 0.96, 1.31),
    'crew:driver-rest': p(-0.74, 1.3, 2.38),
    'crew:fireman': p(-1, -0.82, 1.31),
    'motion:drive-axle': p(blind, 0, radius),
  };
  for (const s of sides) endPoints(a, s, phase);
  return a;
}
function endPoints(a: Record<string, Vec3>, s: number, phase: number) {
  a['coupling:' + s] = p(s * (3.502 - COUPLING_PIVOT_INSET), 0, COUPLING_PIN_Z);
  a['couplingTrigger:' + s] = p(s * 3.502, 0, COUPLING_PIN_Z);
  const step = PTL.step(s);
  const deck = PTL.platform(s);
  a['shunter:' + s] = { ...deck, y: s * deck.y };
  a['water:' + s] = PTL.water(s);
  a['hatch:water:' + s] = PTL.waterHinge(s);
  a['door:hinge:' + s] = p(-1.68, s * 1.21, 1.32);
  a['steam:' + s] = { ...PTL.cylinder, y: s * PTL.cylinder.y };
  a['cross:' + s] = cross(s, phase);
  a['pin:blind:' + s] = pin(blind, s, phase);
  axles.forEach((x, i) => {
    a['axle:' + i] = p(x, 0, radius);
    a['wheel:' + i + ':' + s] = p(x, 0.7175 * s);
    a['pin:' + i + ':' + s] = pin(x, s, phase);
  });
  for (const k of sides) {
    a['step:' + s + ':' + k] = { ...step, y: k * step.y };
    a['buffer:' + s + ':' + k] = p(s * 3.502, k * 0.875, 1.04);
    a['lamp:' + s + ':' + k] = a['tail:' + s + ':' + k] = p(
      s * 2.73,
      k * 0.95,
      1.64,
    );
    a['light:' + s + ':' + k] = p(s * 2.84, k * 0.95, 1.64);
  }
}
