import { driverAngle, G71, G72 } from '../shared/g9-geometry';
import { g71Gear } from './g71-gear';
import { g81Reverser } from './g81-reverser';
import {
  g81CrankPin as pin,
  g81ValvePoints,
  g81Crosshead,
  G81_GUIDE,
} from './g81-motion-points';
import type { Vec3 } from './modular/assembly';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { G81, g81Part } from './g81-spec';
export function g81MotionGear(rotation = 0, axles = G81.axles) {
  if (axles === G72.drivers) return g71Gear(rotation, true);
  if (axles === G71.drivers) return g71Gear(rotation);
  return [
    g81Part('reverser:right', g81Reverser(rotation, axles[1])),
    ...[-1, 1].flatMap((s) =>
      sideGear(s, driverAngle(axles, s, rotation), axles),
    ),
  ];
}
function sideGear(s: number, rotation: number, axles: number[]) {
  return [
    g81Part(`cylinder:${s}`, cylinder(s)),
    g81Part(`crosshead-guide:${s}`, guide(s)),
    g81Part(
      `coupling-rod:${s}`,
      axles
        .slice(1)
        .flatMap((x, i) =>
          rod(pin(axles[i], s, rotation), pin(x, s, rotation), s, 0.047),
        ),
    ),
    g81Part(`connecting-rod:${s}`, connectingRod(s, rotation, axles[1])),
    g81Part(`heusinger:${s}`, valveGear(s, rotation, axles[1])),
  ];
}
function cylinder(s: number) {
  const y = s * 1.13;
  return [
    tube(
      point(G81.cylinderRear, y, 0.95),
      point(7.83, y, 0.95),
      0.37,
      G81.green,
    ),
    ...[G81.cylinderRear, 7.78].map((x) =>
      tube(point(x, y, 0.95), point(x + 0.06, y, 0.95), 0.39, G81.black),
    ),
    box(6.83, y - 0.29, 1.18, 0.95, 0.58, 0.35, G81.green),
    tube(point(7.83, y, 0.95), point(8.45, y, 0.95), 0.07, G81.black),
  ];
}
function guide(s: number) {
  const y = s * 1.14;
  return [
    box(
      G81_GUIDE.rear,
      y - 0.065,
      G81_GUIDE.bottom,
      G81_GUIDE.front - G81_GUIDE.rear,
      0.13,
      0.13,
      G81.red,
    ),
    box(
      G81_GUIDE.rear,
      y - 0.067,
      G81_GUIDE.top - 0.015,
      G81_GUIDE.front - G81_GUIDE.rear,
      0.134,
      0.015,
      G81.gearSteel,
    ),
    guideBracket(s),
  ];
}
function connectingRod(s: number, rotation: number, drive: number) {
  const y = s * 1.14,
    cross = g81Crosshead(s, rotation, drive),
    p = pin(drive, s, rotation);
  return [
    ...rod(point(p.x, y, p.z), cross, s, 0.055),
    ...crossheadShoes(cross, y),
    tube(cross, point(6.85, y, cross.z), 0.05, G81.gearSteel),
  ];
}
function crossheadShoes(cross: Vec3, y: number) {
  const steel = G81.gearSteel;
  return [
    box(cross.x - 0.12, y - 0.11, cross.z - 0.12, 0.24, 0.22, 0.29, steel),
    ...[-1, 1].map((v) =>
      box(
        cross.x - 0.15,
        y + v * 0.09 - 0.02,
        cross.z + 0.17,
        0.3,
        0.04,
        0.16,
        G81.gearSteel,
      ),
    ),
    box(cross.x - 0.15, y - 0.11, cross.z + 0.32, 0.3, 0.22, 0.04, steel),
  ];
}
function valveGear(s: number, rotation: number, drive: number) {
  const y = s * 1.24,
    p = pin(drive, s, rotation);
  const v = g81ValvePoints(s, rotation, drive);
  const rods = [
    [point(p.x, y, p.z), v.eccentric],
    [v.eccentric, v.bottom],
    [v.bottom, v.pivot],
    [v.joint, v.upper],
    [v.upper, v.lower],
    [v.union, v.lower],
    [v.slide, v.valve],
  ];
  return [
    ...rods.map(([a, b]) => tube(a, b, 0.024, G81.gearSteel)),
    ...[p, v.eccentric, v.bottom, v.pivot, v.upper, v.lower].map((a) =>
      tube(
        point(a.x, y - 0.035, a.z),
        point(a.x, y + 0.035, a.z),
        0.055,
        G81.gearSteel,
      ),
    ),
  ];
}

function rod(a: Vec3, b: Vec3, side: number, radius: number) {
  const face = (p: Vec3) => ({ ...p, y: p.y + side * radius * 0.9 });
  return [
    tube(a, b, radius, G81.gearSteel),
    tube(face(a), face(b), radius * 0.3, G81.darkRed),
    ...[a, b].map((p) =>
      tube(
        point(p.x, p.y - 0.065, p.z),
        point(p.x, p.y + 0.065, p.z),
        radius * 1.8,
        G81.gearSteel,
      ),
    ),
  ];
}

function guideBracket(s: number) {
  const y = s * 1.14;
  return box(
    G81_GUIDE.rear - 0.07,
    y - 0.09,
    G81_GUIDE.top,
    0.14,
    0.27,
    s > 0 ? 0.5 : 0.3,
    G81.red,
  );
}
