import { flatRod } from './flat-rod';
import { t11CrossheadGuide, t11CrossheadShoe } from './t11-crosshead';
import { expansionLink, flutedRod } from './p8-running-gear';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { S9, s9Part } from './s9-spec';
import {
  S9_CROSSHEAD,
  S9_MOTION,
  s9Crosshead,
  s9Pin,
  s9ValveLink,
} from './s9-motion';

const CYLINDER_FRONT = S9.cylinderRear + 1.1;

export function s9Gear(rotation = 0) {
  return [
    s9Part('inside-cylinders', insideCylinders()),
    s9Part('air-pump', airPump(7.3, -0.97)),
    ...[-1, 1].flatMap((s) => [
      s9Part(`cylinders:${s}`, cylinder(s)),
      s9Part(`crosshead-guide:${s}`, t11CrossheadGuide(s, S9_CROSSHEAD)),
      s9Part(`motion-bracket:${s}`, bracket(s)),
      ...s9RunningGear(s, rotation),
    ]),
  ];
}

export function s9RunningGear(s: number, rotation = 0) {
  return [
    s9Part(`coupling-rods:${s}`, coupling(s, rotation)),
    s9Part(`connecting-rod:${s}`, connecting(s, rotation)),
    s9Part(`heusinger:${s}`, valveGear(s, rotation)),
    ...(s > 0 ? [s9Part('reverser', reverser(rotation))] : []),
  ];
}

function cylinder(s: number) {
  const y = s * 1.14,
    z = S9_MOTION.pistonZ,
    rear = S9.cylinderRear;
  return [
    tube(point(rear, y, z), point(CYLINDER_FRONT, y, z), 0.34, S9.green),
    ...[rear - 0.03, CYLINDER_FRONT - 0.02].map((x) =>
      tube(point(x, y, z), point(x + 0.05, y, z), 0.36, S9.green),
    ),
    box(rear + 0.05, y - 0.24, z + 0.22, 1.0, 0.48, 0.42, S9.green),
    box(rear + 0.02, y - 0.27, z + 0.64, 1.06, 0.54, 0.03, S9.black),
    tube(
      point(CYLINDER_FRONT, y, z),
      point(CYLINDER_FRONT + 0.12, y, z),
      0.08,
      S9.black,
    ),
    ...steamCasing(s, rear + 0.63, z + 0.66),
  ];
}

function steamCasing(s: number, x: number, z: number) {
  return [box(x, s * 0.86 - 0.13, z, 0.32, 0.26, 2.45 - z, S9.green)];
}

function airPump(x: number, y: number) {
  return [
    tube(point(x, y, 1.6), point(x, y, 1.98), 0.13, S9.black),
    tube(point(x, y, 2.04), point(x, y, 2.42), 0.15, S9.black),
    tube(point(x, y, 1.96), point(x, y, 2.06), 0.045, S9.black),
    ...[1.6, 1.94, 2.04, 2.4].map((z) =>
      tube(point(x, y, z), point(x, y, z + 0.035), 0.165, S9.black),
    ),
    tube(point(x, y, 2.44), point(x - 0.2, y * 0.88, 2.75), 0.026, S9.black),
  ];
}

function insideCylinders() {
  return [
    box(S9.cylinderRear - 0.1, -0.5, 0.78, 1.3, 1.0, 0.6, S9.black),
    tube(
      point(S9.cylinderRear - 0.1, 0, 1.08),
      point(S9.axles[1] + 0.4, 0, 1.0),
      0.05,
      S9.gearSteel,
    ),
  ];
}

function coupling(s: number, rotation: number) {
  const pins = S9.axles.map((x) => s9Pin(x, s, rotation));
  return flutedRod(pins[0], pins[1], s, 0.07, S9.gearSteel);
}

function connecting(s: number, rotation: number) {
  const pin = s9Pin(S9.axles[1], s, rotation),
    cross = s9Crosshead(s, rotation);
  return [
    ...flutedRod({ ...pin, y: cross.y }, cross, s, 0.08, S9.gearSteel),
    ...t11CrossheadShoe(cross, S9_CROSSHEAD),
    tube(
      cross,
      point(S9.cylinderRear, cross.y, S9_MOTION.pistonZ),
      0.045,
      S9.gearSteel,
    ),
  ];
}

function valveGear(s: number, rotation: number) {
  const v = s9ValveLink(s, rotation),
    p = s9Pin(S9.axles[1], s, rotation),
    y = s * 1.24;
  const rods = [
    [point(p.x, y, p.z), v.eccentric],
    [v.eccentric, v.bottom],
    [v.joint, v.upper],
    [v.upper, v.lower],
    [v.lower, v.union],
    [point(s9Crosshead(s, rotation).x, y, S9_MOTION.pistonZ), v.union],
    [v.slide, point(S9.cylinderRear + 0.1, y, v.slide.z)],
  ];
  return [
    ...rods.map(([a, b]) => flatRod(a, b, 0.024, S9.gearSteel)),
    ...expansionLink(v.pivot, v.bottom, S9.gearSteel),
    ...Object.values(v).map((a) =>
      tube(
        point(a.x, y - 0.035, a.z),
        point(a.x, y + 0.035, a.z),
        0.05,
        S9.gearSteel,
      ),
    ),
  ];
}

function bracket(s: number) {
  const x = S9_MOTION.pivotX;
  return [
    box(
      x - 0.07,
      s * 1.2 - 0.06,
      S9_MOTION.pivotZ,
      0.14,
      0.12,
      S9.deckZ - 0.12 - S9_MOTION.pivotZ,
      S9.red,
    ),
    box(x - 0.2, s * 1.2 - 0.1, S9.deckZ - 0.14, 0.4, 0.2, 0.06, S9.red),
  ];
}

function reverser(rotation: number) {
  const v = s9ValveLink(1, rotation),
    x = S9_MOTION.pivotX,
    top = S9.deckZ + 0.15,
    z = S9.deckZ - 0.15;
  return [
    flatRod(
      point(S9.cabFront - 0.35, 1.3, 2.6),
      point(x, 1.32, top),
      0.027,
      S9.green,
    ),
    flatRod(point(x, 1.32, top), point(x, 1.32, z), 0.035, S9.red),
    tube(point(x, 1.24, z), point(x, 1.32, z), 0.05, S9.red),
    flatRod(point(x, 1.24, z), v.joint, 0.04, S9.green),
  ];
}
