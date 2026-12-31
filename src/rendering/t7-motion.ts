import { flatRod } from './flat-rod';
import { extrude } from './t11-tank-body';
import { point as p } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { cityLayouts } from './t11-layout';
import {
  T11_MOTION,
  t11CrankPin,
  t11Crosshead,
  t11Phase,
} from './t11-kinematics';
import { T11, t11Part } from './t11-spec';

const { black, red, gearSteel } = T11;
const drive = {
  ...T11_MOTION,
  ...cityLayouts.t7,
  connectingLength: 2.28,
  pistonZ: 0.73,
};

export function t7Cylinders(s: number) {
  const y = s * 1.14;
  const axis = (x: number) => p(x, y, drive.pistonZ);
  return [
    t11Part('cylinder:' + s, [
      tube(axis(2.56), axis(3.66), 0.293, black),
      ...[2.54, 3.64].map((x) => tube(axis(x), axis(x + 0.055), 0.312, black)),
      tube(axis(3.69), axis(3.73), 0.226, black),
      tube(axis(3.73), axis(3.8), 0.095, black),
      ...slideChest(s),
    ]),
    t11Part('crosshead-guide:' + s, [
      box(0.78, s * 0.916 - 0.04, 1.26, 0.08, 0.08, 0.11, red),
      ...[0.61, 0.85].map((z) =>
        box(1.24, s * 1.225 - 0.031, z - 0.025, 1.33, 0.062, 0.05, gearSteel),
      ),
      box(1.24, s * 1.275 - 0.035, 0.57, 0.085, 0.07, 0.795, red),
      ...[0.61, 0.85].map((z) =>
        box(1.24, s * 1.25 - 0.05, z - 0.035, 0.085, 0.1, 0.07, red),
      ),
      tube(p(1.34, s * 1.255, 1.34), p(1.78, s * 1.225, 0.85), 0.039, red),
    ]),
  ];
}

function slideChest(s: number) {
  const y = s * 1.14;
  return [
    ...extrude(
      [
        [2.73, 0.93],
        [3.36, 0.93],
        [3.49, 1.34],
        [2.86, 1.34],
      ],
      y - 0.29,
      0.58,
      black,
    ),
    box(2.84, y - 0.31, 1.34, 0.675, 0.62, 0.036, black),
    tube(p(2.605, s * 0.916, 1.178), p(2.9, s * 0.916, 1.178), 0.091, black),
  ];
}

export function t7Motion(s: number, angle: number) {
  const pins = drive.axles.map((x) => ({
    ...t11CrankPin(x, s, angle, drive),
    y: s * 0.99,
  }));
  const cross = t11Crosshead(s, angle, drive);
  const y = cross.y;
  return [
    t11Part('coupling-rod:' + s, [
      ...pins.slice(1).map((b, i) => flatRod(pins[i], b, 0.037, gearSteel)),
      ...pins.flatMap((a, i) => crank(s, i, a)),
    ]),
    t11Part('connecting-rod:' + s, [
      flatRod(p(pins[1].x, y, pins[1].z), cross, 0.047, gearSteel),
      box(
        cross.x - 0.115,
        y - 0.065,
        cross.z - 0.105,
        0.23,
        0.18,
        0.21,
        gearSteel,
      ),
      tube(cross, p(cross.x, s * 1.265, cross.z), 0.061, gearSteel),
      tube(cross, p(2.64, y, cross.z), 0.042, gearSteel),
    ]),
    t11Part('allan-gear:' + s, allan(s, t11Phase(s, angle))),
  ];
}

function crank(s: number, i: number, pin: ReturnType<typeof p>) {
  const x = drive.axles[i];
  const tip = i === 1 ? 1.2 : 1.04;
  const at = (y: number) => p(pin.x, s * y, pin.z);
  return [
    flatRod(p(x, s * 0.84, drive.radius), at(0.84), 0.087, red),
    tube(at(0.79), at(tip), 0.074, gearSteel),
    tube(at(0.948), at(1.035), 0.096, gearSteel),
    ...(i === 1 ? [tube(at(1.085), at(1.195), 0.108, gearSteel)] : []),
    tube(at(tip), at(tip + 0.013), 0.048, gearSteel),
  ];
}

function allan(s: number, a: number) {
  const y = s * 0.916;
  const shaft = drive.axles[1];
  const end = (d: number) => eccentric(shaft, y, a + d);
  const top = end(1.92),
    bottom = end(-1.92);
  const pivot = p(0.82, y, 1.31);
  const upper = joint(top, pivot, 1.55, 0.3);
  const lower = joint(bottom, upper, 1.51, 0.39);
  const block = valveBlock(upper, lower);
  return [
    tube(
      p(shaft, s * 0.86, drive.radius),
      p(shaft, y, drive.radius),
      0.132,
      gearSteel,
    ),
    flatRod(top, upper, 0.025, gearSteel),
    flatRod(bottom, lower, 0.025, gearSteel),
    flatRod(upper, lower, 0.044, gearSteel),
    tube(block, p(2.65, y, 1.178), 0.03, gearSteel),
    flatRod(upper, pivot, 0.032, gearSteel),
    ...[upper, lower, block].map((q) =>
      tube(q, p(q.x, s * 1.005, q.z), 0.052, gearSteel),
    ),
  ];
}

function joint(
  a: ReturnType<typeof p>,
  b: ReturnType<typeof p>,
  rod: number,
  arm: number,
) {
  const dx = b.x - a.x,
    dz = b.z - a.z;
  const distance = Math.hypot(dx, dz);
  const u = (rod ** 2 + distance ** 2 - arm ** 2) / (2 * distance);
  const v = Math.sqrt(Math.max(0, rod ** 2 - u ** 2));
  return p(
    a.x + (u * dx + v * dz) / distance,
    a.y,
    a.z + (u * dz - v * dx) / distance,
  );
}

function eccentric(shaft: number, y: number, angle: number) {
  return p(
    shaft + 0.107 * Math.cos(angle),
    y,
    drive.radius + 0.107 * Math.sin(angle),
  );
}

function valveBlock(upper: ReturnType<typeof p>, lower: ReturnType<typeof p>) {
  return p(
    upper.x * 0.8 + lower.x * 0.2,
    upper.y,
    upper.z * 0.8 + lower.z * 0.2,
  );
}
