import { flatRod } from './flat-rod';
import { ITV } from '../shared/itv-geometry';
import { lining } from './itv-lining';
import {
  point as p,
  transform,
  type Vec3,
  type Part,
} from './modular/assembly';
import {
  LOCO_PAINT as c,
  saxonSteel as steel,
  bareSaxonSteel,
} from './loco-paint';
import { box, tube } from './platform-primitives';
import { t11Wheel } from './t11-wheel';
import { t11CrankPin, t11Crosshead, t11ValveLink } from './t11-kinematics';

export const pivotOffset = ITV.pivot;
export const sides = [-1, 1],
  radius = ITV.radius,
  half = ITV.length / 2;
const iron = 0x534e46;
export const piece = (
  name: string,
  shapes: Part['shapes'],
  origin = p(),
  parent = 'itv',
): Part => ({
  id: 'itv:' + name,
  parent,
  origin,
  shapes,
});
const drive = {
  axles: [1, -1],
  radius,
  pivotX: 0.21,
  pivotZ: 1.04,
  connectingLength: 2.06,
  pistonZ: radius,
  unionZ: 0.365,
  slideZ: 0.97,
  eccentricLength: 1.2,
  combinationLength: 1.09,
};
function rods(s: number, phase: number) {
  const crank = t11CrankPin(-1, s, phase, drive),
    other = t11CrankPin(1, s, phase, drive);
  const h = t11Crosshead(s, phase, drive),
    y = h.y;
  return [
    flatRod(crank, other, 0.041, steel),
    flatRod({ ...crank, y }, h, 0.052, steel),
    tube(h, p(2.07, y, radius), 0.034, steel),
    box(h.x - 0.09, y - 0.06, radius - 0.09, 0.18, 0.12, 0.18, iron),
    ...[crank, other].flatMap((q, i) => [
      tube(
        { ...q, y: s * 0.86 },
        { ...q, y: s * (i ? 1.1 : 1.2) },
        0.074,
        iron,
      ),
      flatRod(
        { ...q, y: s * 0.875 },
        p(i ? 1 : -1, s * 0.875, radius),
        0.058,
        c.red,
      ),
    ]),
    ...valve(s, phase),
  ];
}
function valve(s: number, phase: number) {
  const { eccentric, pivot, bottom, joint, upper, lower, union, slide } =
    t11ValveLink(s, phase, drive);
  const y = s * 1.2;
  return [
    flatRod(
      { ...t11CrankPin(-1, s, phase, drive), y },
      eccentric,
      0.035,
      steel,
    ),
    flatRod(eccentric, bottom, 0.025, iron),
    flatRod(bottom, joint, 0.044, steel),
    flatRod(joint, upper, 0.024, steel),
    flatRod(upper, lower, 0.028, steel),
    flatRod(lower, union, 0.022, steel),
    flatRod(union, t11Crosshead(s, phase, drive), 0.031, iron),
    tube(slide, p(2.02, y, slide.z), 0.025, steel),
    ...[eccentric, pivot, bottom, joint, upper, lower, union].map((q) =>
      tube({ ...q, y: y - 0.04 }, { ...q, y: y + 0.04 }, 0.044, iron),
    ),
  ];
}
function cylinderCasing(s: number, r: number, x: number) {
  const paint = 'locomotivePaint',
    y = s * 1.1;
  const at = (u: number) => p(u, y, radius);
  const bottom = radius - r + 0.01,
    height = 1.04 - bottom;
  return [
    tube(at(1.84), at(x), r, c.green, paint),
    ...[1.84, x].map((u) =>
      tube(at(u - 0.034), at(u + 0.034), r + 0.02, c.green, paint),
    ),
    box(1.85, y - r, 0.76, x - 1.85, 2 * r, 0.35, c.green, paint),
    box(
      1.876,
      y + s * r - 0.025,
      bottom,
      x - 1.912,
      0.05,
      height,
      c.green,
      paint,
    ),
    ...lining(s, 1.876, x - 1.912, bottom, height, 1.1 + r + 0.028),
  ];
}
function cylinder(s: number, front: boolean) {
  const at = (u: number, z: number) => p(u, s * 1.1, z);
  return [
    ...cylinderCasing(s, front ? 0.25 : 0.345, front ? 2.59 : 2.71),
    ...[0.51, 0.75].map((z) => tube(at(0.58, z), at(1.84, z), 0.032, iron)),
    tube(at(0.58, 0.46), at(0.58, 1.31), 0.036, c.black),
    tube(p(0.21, s * 1.2, 1.04), p(0.21, s * 1.2, 1.31), 0.043, c.black),
  ];
}
function frame(s: number) {
  const y = s * 0.58;
  return [
    box(-2.04, y - 0.06, 0.82, 4.48, 0.12, 0.39, c.darkRed),
    ...sides.flatMap((x) => [
      box(x - 0.19, y - 0.074, 0.45, 0.38, 0.148, 0.49, c.black),
      ...(s > 0
        ? [tube(p(x, -0.83, radius), p(x, 0.83, radius), 0.082, c.black)]
        : []),
      tube(p(x - 0.41, s * 0.8, 1.27), p(x + 0.41, s * 0.8, 1.27), 0.05, iron),
    ]),
  ];
}
const bogieYaw = (end: number, bend: number) =>
  (end > 0 ? Math.PI : 0) + end * bend;
export function driveAnchors(end: number, rotation: number, bend: number) {
  const anchors: Record<string, Vec3> = {};
  const at = (q: Vec3) =>
    transform(q, p(end * pivotOffset), bogieYaw(end, bend));
  const phase = -end * rotation;
  for (const s of sides) {
    const key = end + ':' + s;
    anchors['axle:' + key] = at(p(s, 0, radius));
    anchors['crank:' + key] = at(t11CrankPin(-1, s, phase, drive));
    anchors['crosshead:' + key] = at(t11Crosshead(s, phase, drive));
    anchors['steam:cylinder:' + key] = at(
      p(
        ITV.pivot - (end > 0 ? ITV.cylinder.x : ITV.rearCylinder.x),
        s * ITV.cylinder.y,
        end > 0 ? ITV.cylinder.z : ITV.rearCylinder.z,
      ),
    );
  }
  return anchors;
}
export function bogie(end: number, rotation: number, bend: number) {
  const front = end > 0,
    name = front ? 'hd' : 'nd',
    phase = -end * rotation;
  const base = piece(name, [], p(end * pivotOffset));
  base.yaw = bogieYaw(end, bend);
  const child = (id: string, q: Part['shapes'], origin = p()) =>
    piece(name + ':' + id, q, origin, base.id);
  return [
    base,
    child('bearing', [
      box(-0.45, -0.65, 1.11, 0.9, 1.3, 0.14, c.darkRed),
      tube(p(0, 0, 1.23), p(0, 0, 1.636), 0.387, c.black),
      box(2.06, -1.08, 0.75, 0.43, 2.16, 0.33, c.black),
      tube(p(2.29, 0, 0.88), p(2.29, 0, 1.61), 0.138, iron),
    ]),
    ...sides.flatMap((s) => [
      child('frame:' + s, frame(s)),
      child('cylinder:' + s, cylinder(s, front)),
      child('rods:' + s, rods(s, phase)),
      ...sides.flatMap((x) =>
        t11Wheel(x, radius, s, true, phase, true, x === -1).map((q) =>
          child(q.id.slice(4), q.shapes.map(bareSaxonSteel), q.origin),
        ),
      ),
    ]),
  ];
}
