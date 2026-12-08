import { t11CrossheadGuide, t11CrossheadShoe } from './t11-crosshead';
import { point } from './modular/assembly';
import type { Vec3 } from './modular/assembly';
import { tube, box } from './platform-primitives';
import { P8, p8Part } from './p8-spec';
import {
  P8_CROSSHEAD,
  P8_MOTION,
  p8Crosshead,
  p8Pin,
  p8ValveLink,
} from './p8-motion';
export function p8RunningGear(rotation = 0) {
  return [-1, 1].flatMap((s) => [
    p8Part(`coupling-rods:${s}`, coupling(s, rotation)),
    p8Part(`crosshead-guide:${s}`, t11CrossheadGuide(s, P8_CROSSHEAD)),
    p8Part(`connecting-rod:${s}`, connecting(s, rotation)),
    p8Part(`heusinger:${s}`, valveGear(s, rotation)),
    p8Part(`motion-bracket:${s}`, bracket(s)),
    ...(s > 0 ? [p8Part('reverser', reverser(rotation))] : []),
  ]);
}
function coupling(s: number, rotation: number) {
  const pins = P8.axles.map((x) => p8Pin(x, s, rotation));
  return pins.slice(1).flatMap((p, i) => flutedRod(pins[i], p, s, 0.065));
}
function connecting(s: number, rotation: number) {
  const pin = p8Pin(P8.axles[1], s, rotation),
    cross = p8Crosshead(s, rotation);
  return [
    ...flutedRod({ ...pin, y: cross.y }, cross, s, 0.075),
    ...t11CrossheadShoe(cross, P8_CROSSHEAD),
    tube(cross, point(P8.cylinderRear, cross.y, 1.02), 0.045, P8.gearSteel),
  ];
}
function valveGear(s: number, rotation: number) {
  const v = p8ValveLink(s, rotation),
    p = p8Pin(P8.axles[1], s, rotation),
    y = s * 1.24;
  const rods = [
    [point(p.x, y, p.z), v.eccentric],
    [v.eccentric, v.bottom],
    [v.joint, v.upper],
    [v.upper, v.lower],
    [v.lower, v.union],
    [point(p8Crosshead(s, rotation).x, y, 1.02), v.union],
    [v.slide, point(P8.cylinderRear + 0.1, y, v.slide.z)],
  ];
  return [
    ...rods.map(([a, b]) => tube(a, b, 0.023, P8.gearSteel)),
    ...expansionLink(v.pivot, v.bottom),
    ...Object.values(v).map((a) =>
      tube(
        point(a.x, y - 0.035, a.z),
        point(a.x, y + 0.035, a.z),
        0.05,
        P8.gearSteel,
      ),
    ),
  ];
}
export function expansionLink(pivot: Vec3, bottom: Vec3, steel = P8.gearSteel) {
  const dx = (bottom.x - pivot.x) / 0.4,
    dz = (bottom.z - pivot.z) / 0.4;
  return [-1, 1].flatMap((s) => {
    const path = Array.from({ length: 13 }, (_, i) => {
      const t = -0.4 + i / 15,
        offset = 0.2 * t * t + s * 0.022;
      return point(
        pivot.x + dx * t - dz * offset,
        pivot.y,
        pivot.z + dz * t + dx * offset,
      );
    });
    return path.slice(1).map((p, i) => tube(path[i], p, 0.012, steel));
  });
}
export function flutedRod(
  a: Vec3,
  b: Vec3,
  s: number,
  r: number,
  steel = P8.gearSteel,
) {
  const face = (p: Vec3) => ({ ...p, y: p.y + s * r * 0.9 });
  return [
    tube(a, b, r, steel),
    tube(face(a), face(b), r * 0.3, P8.darkRed),
    ...[a, b].map((p) =>
      tube(
        point(p.x, p.y - 0.065, p.z),
        point(p.x, p.y + 0.065, p.z),
        r * 1.8,
        steel,
      ),
    ),
  ];
}
function bracket(s: number) {
  return [
    box(
      P8_MOTION.pivotX - 0.07,
      s * 1.2 - 0.06,
      1.43,
      0.14,
      0.12,
      0.34,
      P8.red,
    ),
    box(P8_MOTION.pivotX - 0.18, s * 1.2 - 0.1, 1.73, 0.36, 0.2, 0.055, P8.red),
  ];
}
function reverser(rotation: number) {
  const v = p8ValveLink(1, rotation);
  return [
    tube(
      point(P8.cabFront + 0.05, 0.93, 2.55),
      point(P8_MOTION.pivotX, 0.93, 1.88),
      0.027,
      P8.green,
    ),
    tube(
      point(P8_MOTION.pivotX, 0.93, 1.88),
      point(P8_MOTION.pivotX, 1.24, 1.88),
      0.05,
      P8.red,
    ),
    tube(point(P8_MOTION.pivotX, 1.24, 1.88), v.joint, 0.04, P8.green),
  ];
}
