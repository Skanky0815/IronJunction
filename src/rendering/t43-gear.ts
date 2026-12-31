import { flatRod } from './flat-rod';
import { point as p } from './modular/assembly';
import { extrude } from './t11-tank-body';
import { box, tube, surface } from './platform-primitives';
import { T11 as c, t11Part } from './t11-spec';
import { cityLayouts } from './t11-layout';
import { t11Wheel } from './t11-wheel';
import { t11Phase } from './t11-kinematics';

const g = cityLayouts.t43;
const { radius: r, runnerRadius: rr, leadingAxle: lead } = g;
const [drive, front] = g.axles;
const { red, darkRed, black, motion } = c;
const sides = [-1, 1];
export function werraGear(angle: number, moving: boolean) {
  return sides.flatMap((s) => [
    ...g.axles.flatMap((x) =>
      t11Wheel(x, r, s, true, angle, !moving, x === drive),
    ),
    ...t11Wheel(lead, rr, s, false, (angle * r) / rr, !moving, false),
    rods(s, angle),
  ]);
}
function rods(s: number, angle: number) {
  const a = t11Phase(s, angle),
    y = s * 1.12;
  const dx = (g.stroke / 2) * Math.cos(a),
    z = r + (g.stroke / 2) * Math.sin(a);
  const pin = p(drive + dx, y, z),
    head = p(pin.x + Math.sqrt(3.015 ** 2 - (z - 0.83) ** 2), y, 0.83);
  return t11Part('connecting-rod:' + s, [
    ...g.axles.map((x) =>
      tube(
        p(x + dx, s * 0.8, z),
        p(x + dx, s * (x === drive ? 1.225 : 1.02), z),
        0.081,
        motion,
      ),
    ),
    flatRod(p(front + dx, s * 0.96, z), p(pin.x, s * 0.96, z), 0.052, motion),
    flatRod(pin, head, 0.057, motion),
    tube(head, p(1.48, y, 0.83), 0.036, c.steel),
    box(head.x - 0.092, y - 0.062, 0.744, 0.184, 0.124, 0.172, motion),
    ...valveGear(s, a, pin.x, z),
  ]);
}
function valveGear(s: number, a: number, x: number, z: number) {
  const eccentric = p(
    drive + 0.122 * Math.sin(a),
    s * 1.21,
    r - 0.122 * Math.cos(a),
  );
  const link = p(0.437 + 0.077 * Math.sin(a), s * 1.21, 1.08);
  return [
    flatRod(p(0.553, s * 1.21, 0.61), link, 0.033, motion),
    flatRod(link, p(0.467, s * 1.21, 1.422), 0.031, motion),
    flatRod(p(x, s * 1.21, z), eccentric, 0.04, motion),
    flatRod(link, p(1.44, s * 1.21, 1.121), 0.027, motion),
    flatRod(eccentric, link, 0.026, motion),
  ];
}
function board(x: number, length: number, half: number, z: number) {
  return {
    ...box(x, -half, z - 0.062, length, 2 * half, 0.062, red),
    faceStyles: {
      xMax: { color: black, material: 'locomotivePaint' as const },
      zMax: { color: black, material: 'locomotivePaint' as const },
    },
  };
}
export const sill: [number, number][] = [
  [-2.87, 1.2],
  [-2.74, 1.222],
  [-2.47, 1.385],
  [-2.33, 1.41],
];
function ramp() {
  return sill.slice(1).flatMap(([x, z], i) => {
    const [u, h] = sill[i];
    return [
      ...extrude(
        [
          [u, h - 0.062],
          [x, z - 0.062],
          [x, z],
          [u, h],
        ],
        -1.4,
        2.8,
        red,
      ).filter((_, j) => j !== 4),
      surface(
        [p(u, -1.4, h), p(u, 1.4, h), p(x, 1.4, z), p(x, -1.4, z)],
        black,
      ),
    ];
  });
}
function cheek(s: number) {
  const profile: [number, number][] = [[1.847, 1.348]];
  for (let i = 0; i <= 12; i++) {
    const a = Math.PI * (1 - i / 12);
    profile.push([lead + 0.653 * Math.cos(a), rr + 0.653 * Math.sin(a)]);
  }
  profile.push([3.77, rr], [3.77, 1.348]);
  return [
    ...extrude(profile, s * 0.644 - 0.039, 0.078, red),
    box(3.153, s * 0.644 - 0.039, 0.256, 0.617, 0.078, rr - 0.256, black),
  ];
}
export function werraFrame() {
  return t11Part('frame', [
    board(-4.29, 1.42, 1.4, 1.2),
    ...ramp(),
    board(-2.33, 4.27, 1.4, 1.41),
    board(1.94, 1.92, 1.139, 1.41),
    box(3.86, -1.315, 1.18, 0.43, 2.63, 0.062, black),
    box(3.81, -1.139, 1.18, 0.05, 2.278, 0.168, black),
    box(-4.31, -1.33, 0.9, 0.16, 2.66, 0.28, red),
    ...sides.flatMap(frameSide),
    ...[...g.axles, lead].map((x) => {
      const z = x === lead ? rr : r;
      return tube(p(x, -0.84, z), p(x, 0.84, z), 0.084, darkRed);
    }),
  ]);
}
function frameSide(s: number) {
  const y = s * 0.53;
  return [
    box(-4.23, y - 0.06, 0.623, 8.46, 0.12, 0.512, red),
    box(-2.47, y - 0.06, 1.135, 6.28, 0.12, 0.213, red),
    ...cheek(s),
    box(0.294, s * 1.18 - 0.078, 1.32, 0.328, 0.156, 0.121, darkRed),
    tube(p(0.467, s * 1.18, 1.416), p(0.467, s * 1.27, 1.416), 0.072, motion),
    ...axleBoxes(y),
    box(-4.29, s * 1.096 - 0.26, 0.812, 0.635, 0.52, 0.326, red),
    tube(p(-4.03, s * 0.66, 0.692), p(-4.03, s * 1.17, 0.692), 0.216, red),
    ...[-3.39, -2.84].map((x) =>
      tube(p(x, s * 1.35, 1.14), p(x, s * 1.46, 0.433), 0.026, red),
    ),
    ...[0.433, 0.83].map((z) =>
      box(-3.42, s * 1.45 - 0.114, z, 0.61, 0.228, 0.045, black),
    ),
    box(4.055, s * 0.72 - 0.055, 0.1, 0.07, 0.11, 0.87, black),
    tube(p(-2.87, s * 1.006, 0.758), p(-1.3, s * 1.006, 1.26), 0.023, red),
  ];
}
export function werraCylinder(s: number) {
  const y = s * 1.12;
  return t11Part('cylinder:' + s, [
    box(1.12, s * 0.79 - 0.195, 0.565, 0.792, 0.39, 0.69, red),
    tube(p(1.125, y, 0.83), p(1.871, y, 0.83), 0.298, c.green),
    box(1.12, y - 0.3, 0.83, 0.76, 0.6, 0.416, c.green),
    ...[1.065, 1.86].map((x) =>
      tube(p(x, y, 0.83), p(x + 0.072, y, 0.83), 0.314, black),
    ),
    box(1.12, y - 0.276, 1.187, 0.768, 0.552, 0.161, c.green),
    ...[0.68, 0.94].map((z) =>
      box(0.32, y - 0.043, z, 0.87, 0.086, 0.04, motion),
    ),
    tube(p(0.463, y, 0.68), p(0.463, y, 1.265), 0.034, red),
    tube(p(1.898, y, 0.83), p(2.29, y, 0.83), 0.041, black),
    tube(p(1.86, s * 0.924, 1.265), p(3.296, s * 0.924, 1.265), 0.064, red),
  ]);
}

function axleBoxes(y: number) {
  return [...g.axles, lead].map((x) =>
    box(
      x - 0.18,
      y - 0.09,
      (x === lead ? rr : r) - 0.19,
      0.36,
      0.18,
      0.436,
      darkRed,
    ),
  );
}
