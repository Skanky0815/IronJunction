import { flatRod } from './flat-rod';
import { sideBoards } from './loco-running-boards';
import {
  hinge,
  water,
  sand,
  coal,
  coalHinge,
  entryHinge,
  step,
} from './r33-points';
import {
  BAVARIAN_LOCO_PAINT as c,
  paintedBavarianShapes,
} from './bavarian-loco-paint';
import { point as p, type Part, type Vec3 } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { t3BufferBeam } from './t3-buffer-beam';
import { t11Wheel } from './t11-wheel';
import { t11Phase, circleJoint, combination } from './t11-kinematics';
import { LOCO_PAINT } from './loco-paint';
import { COUPLING_PIN_Z, COUPLING_PIVOT_INSET } from './screw-coupling-model';
import { lampShapes } from './loco-lamp-shapes';

import { R33 } from '../shared/r33-geometry';
export const radius = R33.radius,
  half = R33.length / 2,
  sides = [-1, 1];
const axles = [1.73, -0.07, -1.87],
  { green, black, iron, steel } = c;
export const part = (
  name: string,
  shapes: Part['shapes'],
  origin = p(),
): Part => ({
  id: 'r33:' + name,
  parent: 'r33',
  origin,
  shapes: paintedBavarianShapes(shapes),
});
export function wheels(x: number, s: number, phase: number, center = axles[1]) {
  return t11Wheel(x, radius, s, true, phase, true, x === center).map((q) =>
    part(
      q.id.slice(4),
      [
        ...q.shapes.map((a) => ({
          ...a,
          color: a.color === LOCO_PAINT.motion ? steel : green,
        })),
        ...(q.id.endsWith(':counterweight') ? [crankArm(s, phase)] : []),
      ],
      q.origin,
    ),
  );
}
export function crank(x: number, s: number, phase: number) {
  const a = t11Phase(s, phase);
  return p(x + 0.305 * Math.cos(a), s * 0.975, radius + 0.305 * Math.sin(a));
}
function crankArm(s: number, phase: number) {
  const y = s * 0.871;
  return flatRod(p(0, y, radius), { ...crank(0, s, phase), y }, 0.055, green);
}
const standard = { axles, rod: 1.95, pivot: 0.92, link: 1.16 };
export function head(s: number, phase: number, g = standard) {
  const b = crank(g.axles[1], s, phase);
  return p(b.x + Math.sqrt(g.rod ** 2 - (b.z - 0.62) ** 2), s * 1.1, 0.62);
}
export function drive(s: number, phase: number, g = standard) {
  const pins = g.axles.map((x) => crank(x, s, phase)),
    h = head(s, phase, g);
  return part('rods:' + s, [
    flatRod(pins[0], pins[2], 0.042, steel),
    flatRod({ ...pins[1], y: h.y }, h, 0.054, iron),
    tube(h, p(h.x + 1.07, h.y, h.z), 0.035, steel),
    box(h.x - 0.086, h.y - 0.059, 0.527, 0.172, 0.118, 0.186, iron),
    tube(h, { ...h, y: s * 1.195 }, 0.05, steel),
    ...pins.flatMap((j, i) => {
      const y = s * (i === 1 ? 1.19 : 1.04);
      return [
        tube({ ...j, y: s * 0.915 }, { ...j, y }, 0.071, steel),
        tube({ ...j, y }, { ...j, y: y + s * 0.015 }, 0.034, black),
      ];
    }),
  ]);
}
export function valveJoints(s: number, phase: number, g = standard) {
  const a = t11Phase(s, phase),
    y = s * 1.19,
    b = crank(g.axles[1], s, phase),
    h = head(s, phase, g);
  const eccentric = p(
    g.axles[1] - 0.134 * Math.sin(a),
    y,
    radius + 0.134 * Math.cos(a),
  );
  const pivot = p(g.pivot, y, 1.345),
    bottom = circleJoint(pivot, 0.63, eccentric, 1, false);
  const joint = p(
    pivot.x + (bottom.x - pivot.x) * 0.58,
    y,
    pivot.z + (bottom.z - pivot.z) * 0.58,
  );
  const union = p(h.x - 0.24, y, 0.395);
  const link = combination(joint, union, {
    slideZ: 1.035,
    combinationLength: g.link,
  });
  return { y, b, h, eccentric, bottom, pivot, joint, union, link };
}
export function r33Valve(s: number, phase: number) {
  const { eccentric, bottom, pivot, joint, union, link } = valveJoints(
    s,
    phase,
  );
  return { eccentric, bottom, pivot, joint, union, ...link };
}
export function valve(s: number, phase: number, g = standard) {
  const { y, b, h, eccentric, bottom, pivot, joint, union, link } = valveJoints(
    s,
    phase,
    g,
  );
  const { upper, lower, slide } = link;
  return part('rods:valve:' + s, [
    flatRod({ ...b, y }, eccentric, 0.038, iron),
    flatRod(eccentric, bottom, 0.024, steel),
    flatRod(bottom, pivot, 0.047, green),
    flatRod(joint, upper, 0.025, steel),
    flatRod(upper, lower, 0.028, steel),
    flatRod(lower, union, 0.022, iron),
    flatRod({ ...h, y }, union, 0.032, iron),
    tube(slide, p(slide.x + 0.76, y, slide.z), 0.023, steel),
    ...[eccentric, bottom, joint, upper, slide, lower, union].map((q) =>
      tube(
        { ...q, y: y - s * 0.035 },
        { ...q, y: y + s * 0.035 },
        0.041,
        steel,
      ),
    ),
  ]);
}
function cylinder(s: number) {
  const y = s * 1.1,
    at = (x: number, z: number) => p(x, s * 1.404, z);
  return part('cylinder:' + s, [
    tube(p(2.68, y, 0.62), p(3.55, y, 0.62), 0.308, green),
    ...[2.66, 3.56].map((x) =>
      tube(p(x - 0.03, y, 0.62), p(x + 0.03, y, 0.62), 0.321, black),
    ),
    tube(p(3.59, y, 0.62), p(3.7, y, 0.62), 0.165, black),
    box(2.68, y - 0.245, 0.77, 0.87, 0.49, 0.43, green),
    surface(
      [
        at(2.69, 0.82),
        at(3.54, 0.82),
        p(3.54, s * 1.19, 1.36),
        p(2.69, s * 1.19, 1.36),
      ],
      green,
    ),
    ...cylinderTrim(s),
    ...[0.493, 0.747].map((z) =>
      tube(p(1.33, y, z), p(2.71, y, z), 0.034, black),
    ),
    tube(p(1.33, y, 0.46), p(1.33, y, 1.4), 0.036, black),
    tube(p(2.51, y, 0.62), p(2.69, y, 0.62), 0.075, black),
    tube(p(2.52, s * 1.19, 1.035), p(2.72, s * 1.19, 1.035), 0.057, black),
  ]);
}
function frame(s: number) {
  const y = s * 0.59;
  return part('frame:' + s, [
    box(-4.33, y - 0.054, 1.027, 8.66, 0.108, 0.34, black),
    ...axles.flatMap((x) => [
      box(x - 0.22, y - 0.06, 0.389, 0.44, 0.12, 0.646, c.shadow),
      tube(
        p(x - 0.46, s * 0.692, 1.12),
        p(x - 0.592, s * 0.692, 0.45),
        0.039,
        black,
      ),
    ]),
    ...[-1.28, 0.58].map((x) =>
      box(x, y - 0.05, 0.36, 0.63, 0.1, 0.69, c.shadow),
    ),
    ...sides.flatMap((k) => [
      tube(p(k * 3.69, y, 1.04), p(k * 4.28, y, 0.816), 0.069, black),
      tube(p(k * 4.08, y, 0.97), p(k * 4.22, y, 0.173), 0.041, black),
      box(k * 4.22 - 0.106, y - 0.09, 0.147, 0.212, 0.18, 0.054, black),
    ]),
    tube(p(-2.51, s * 0.686, 0.341), p(1.39, s * 0.686, 0.341), 0.028, black),
    tube(p(-3.59, s * 0.57, 0.76), p(-2.39, s * 0.57, 1.08), 0.051, black),
  ]);
}
export function steps(s: number) {
  const at = (x: number, z: number) => p(x, s * 1.378, z);
  return [
    ...[-4.18, -3.66].map((x) => tube(at(x, 1.4), at(x, 0.36), 0.022, black)),
    ...[0.34, 0.68, 1.02].flatMap((z) => [
      box(-4.22, s * 1.36 - 0.144, z, 0.6, 0.288, 0.047, black, 'iron'),
      tube(
        p(-4.22, s * 1.504, z + 0.036),
        p(-3.62, s * 1.504, z + 0.036),
        0.015,
        black,
      ),
    ]),
    tube(at(-3.66, 1.29), at(-3.13, 0.983), 0.028, black),
    tube(at(-3.13, 0.983), p(-3.13, s * 0.59, 1.04), 0.028, black),
  ];
}
function bufferSupport(s: number) {
  return [
    box(-0.08, -1.276, 1.175, 0.16, 2.552, 0.19, black),
    ...sides.flatMap((k) => [
      tube(p(-s * 0.32, k * 1.11, 1.34), p(0, k * 1.11, 1.059), 0.044, black),
      ...[0.953, 1.303].map((z) =>
        tube(
          p(s * 0.078, k * 1.16, z),
          p(s * 0.104, k * 1.16, z),
          0.028,
          black,
        ),
      ),
    ]),
  ];
}
export function beam(s: number, lengthHalf = half) {
  return part(
    'beam:' + s,
    [
      ...bufferSupport(s),
      ...t3BufferBeam(s).shapes.map((q) =>
        q.color === LOCO_PAINT.red ? { ...q, color: black } : q,
      ),
    ],
    p(s * (lengthHalf - 0.65)),
  );
}
const lampX = (s: number) => (s > 0 ? 4.21 : -4.38);
export function lamps() {
  return sides.flatMap((s) =>
    sides.map((k) =>
      part(
        'lamp:' + s + ':' + k,
        lampShapes(lampX(s), s > 0 ? 1.437 : 1.65, [k]),
      ),
    ),
  );
}
export function chassis(phase: number) {
  return [
    part('deck', [
      ...sideBoards(
        box(-4.34, -1.32, 1.36, 8.68, 2.64, 0.077, black, 'cabMetal'),
        0.51,
        -2.04,
        2.55,
      ),
      tube(p(-3.42, -0.57, 0.733), p(-3.42, 0.57, 0.733), 0.215, black),
      ...sides.map((s) =>
        box(-3.48, s * 0.42 - 0.045, 0.782, 0.12, 0.09, 0.59, black),
      ),
      ...axles.map((x) =>
        tube(p(x, -0.86, radius), p(x, 0.86, radius), 0.085, black),
      ),
    ]),
    ...sides.flatMap((s) => [
      beam(s),
      frame(s),
      part('steps:' + s, steps(s)),
      cylinder(s),
      ...axles.flatMap((x) => wheels(x, s, phase)),
      drive(s, phase),
      valve(s, phase),
    ]),
  ];
}
export function r33Anchors(phase = 0) {
  const a: Record<string, Vec3> = {
    chimney: R33.chimney,
    sand,
    coal: coal(-1),
    'hatch:coal': coalHinge(-1),
    'crew:driver-rest': p(-3.79, 1.294, 2.518),
    'lamp:top': p(3.66, 0, 3.23),
    'light:top': p(3.802, 0, 3.23),
    'hatch:sand': p(sand.x - 0.214, 0, sand.z),
    'hinge:smokebox': hinge,
    'steam:valve': R33.valve,
    'motion:drive-axle': p(axles[1], 0, radius),
    'crew:driver': p(-4.01, 0.87, 1.49),
    'crew:fireman': p(-4.01, -0.82, 1.49),
  };
  for (const s of sides) {
    addAnchors(a, s, phase);
  }
  return a;
}

function addAnchors(a: Record<string, Vec3>, s: number, phase: number) {
  a['coal:' + s] = coal(s);
  a['hatch:coal:' + s] = coalHinge(s);
  a['water:' + s] = water(s);
  a['hatch:water:' + s] = { ...water(s), x: 0.125 };
  a['door:hinge:' + s] = entryHinge(s);
  a['coupling:' + s] = p(s * (half - COUPLING_PIVOT_INSET), 0, COUPLING_PIN_Z);
  a['couplingTrigger:' + s] = p(s * half, 0, COUPLING_PIN_Z);
  a['steam:' + s] = { ...R33.cylinder, y: s * R33.cylinder.y };
  a['cross:' + s] = head(s, phase);
  a['shunter:' + s] = step(s);
  for (const [key, value] of Object.entries(r33Valve(s, phase)))
    a[key + ':' + s] = value;
  runningPoints(a, s, phase);
}
function runningPoints(a: Record<string, Vec3>, s: number, phase: number) {
  axles.forEach((x, i) => {
    a['axle:' + i] = p(x, 0, radius);
    a['wheel:' + i + ':' + s] = p(x, s * 0.7175);
    a['pin:' + i + ':' + s] = crank(x, s, phase);
  });
  for (const k of sides) {
    a['step:' + s + ':' + k] = step(k);
    a['buffer:' + s + ':' + k] = p(s * half, k * 0.875, 1.04);
    a['light:' + s + ':' + k] = p(
      lampX(s) + s * 0.105,
      k * 0.95,
      s > 0 ? 1.807 : 2.02,
    );
    a['lamp:' + s + ':' + k] = a['tail:' + s + ':' + k] = p(
      lampX(s),
      k * 0.95,
      s > 0 ? 1.807 : 2.02,
    );
  }
}

function cylinderTrim(s: number) {
  const at = (x: number, z: number) => p(x, s * 1.41, z);
  return [
    box(2.73, s * 1.333 - 0.076, 0.39, 0.77, 0.152, 0.44, green),
    ...[0.41, 0.81].map((z) => tube(at(2.75, z), at(3.48, z), 0.009, c.lining)),
    ...[2.75, 3.48].map((x) => tube(at(x, 0.41), at(x, 0.81), 0.009, c.lining)),
    ...[2.69, 3.54].map((x) =>
      surface(
        [
          p(x, s * 0.89, 0.82),
          at(x, 0.82),
          p(x, s * 1.19, 1.36),
          p(x, s * 0.89, 1.36),
        ],
        green,
      ),
    ),
  ];
}
