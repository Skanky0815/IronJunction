import { flatRod } from './flat-rod';
import { point as p } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T11 as c, t11Part } from './t11-spec';
import { cityLayouts } from './t11-layout';
import { t11Wheel } from './t11-wheel';
import { t11Phase } from './t11-kinematics';

const g = cityLayouts.t41;
const { radius: r, runnerRadius: rr, leadingAxle: lead } = g;
const [rear, drive] = g.axles;
const { red, darkRed, black, motion } = c;
const sides = [-1, 1];
export function stadtbahnGear(angle: number, moving: boolean) {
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
    head = p(pin.x + Math.sqrt(1.97 ** 2 - (z - 0.83) ** 2), y, 0.83);
  return t11Part('connecting-rod:' + s, [
    ...g.axles.map((x) =>
      tube(
        p(x + dx, s * 0.8, z),
        p(x + dx, s * (x === drive ? 1.225 : 1.02), z),
        0.081,
        motion,
      ),
    ),
    flatRod(p(rear + dx, s * 0.96, z), p(pin.x, s * 0.96, z), 0.052, motion),
    flatRod(pin, head, 0.057, motion),
    tube(head, p(3.21, y, 0.83), 0.036, c.steel),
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
  const link = p(1.47 + 0.077 * Math.sin(a), s * 1.21, 1.08);
  return [
    flatRod(p(1.57, s * 1.21, 0.61), link, 0.033, motion),
    flatRod(link, p(1.51, s * 1.21, 1.422), 0.031, motion),
    flatRod(p(x, s * 1.21, z), eccentric, 0.04, motion),
    flatRod(link, p(3.18, s * 1.21, 1.121), 0.027, motion),
    flatRod(eccentric, link, 0.026, motion),
  ];
}
export function stadtbahnFrame() {
  return t11Part('frame', [
    {
      ...box(-4.33, -1.4, 1.258, 6.99, 2.8, 0.062, red),
      faceStyles: { zMax: { color: black, material: 'locomotivePaint' } },
    },
    box(2.66, -0.81, 1.258, 1.19, 1.62, 0.062, black),
    box(3.85, -1.315, 1.258, 0.48, 2.63, 0.062, black),
    box(4.19, -1.3, 1.18, 0.16, 2.6, 0.078, red),
    box(-4.35, -1.33, 0.9, 0.16, 2.66, 0.28, red),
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
    box(-4.23, y - 0.06, 0.623, 8.46, 0.12, 0.635, red),
    box(1.361, s * 1.18 - 0.078, 1.32, 0.328, 0.156, 0.121, darkRed),
    tube(p(1.51, s * 1.18, 1.416), p(1.51, s * 1.27, 1.416), 0.072, motion),
    ...[...g.axles, lead].map((x) =>
      box(
        x - 0.18,
        y - 0.09,
        (x === lead ? rr : r) - 0.19,
        0.36,
        0.18,
        0.436,
        darkRed,
      ),
    ),
    box(-4.29, s * 1.096 - 0.26, 0.868, 0.635, 0.52, 0.39, red),
    tube(p(-4.03, s * 0.66, 0.692), p(-4.03, s * 1.17, 0.692), 0.216, red),
    ...[-3.39, -2.84].map((x) =>
      tube(p(x, s * 1.35, 1.26), p(x, s * 1.46, 0.433), 0.026, red),
    ),
    ...[0.433, 0.83].map((z) =>
      box(-3.42, s * 1.45 - 0.114, z, 0.61, 0.228, 0.045, black),
    ),
    tube(p(4.09, s * 0.72, 0.97), p(4.09, s * 0.72, 0.1), 0.033, black),
    tube(p(-2.87, s * 1.006, 0.758), p(-1.3, s * 1.006, 1.26), 0.023, red),
  ];
}
export function stadtbahnCylinder(s: number) {
  const y = s * 1.12;
  return t11Part('cylinder:' + s, [
    box(3.11, s * 0.793 - 0.195, 0.565, 0.682, 0.39, 0.69, red),
    tube(p(3.09, y, 0.83), p(3.84, y, 0.83), 0.343, black),
    box(3.11, y - 0.315, 0.83, 0.72, 0.63, 0.403, black),
    ...[3.035, 3.8].map((x) =>
      tube(p(x, y, 0.83), p(x + 0.077, y, 0.83), 0.356, black),
    ),
    box(3.09, y - 0.28, 1.206, 0.76, 0.56, 0.052, black),
    ...[0.68, 0.94].map((z) =>
      box(1.65, y - 0.043, z, 1.48, 0.086, 0.04, motion),
    ),
    tube(p(1.66, y, 0.68), p(1.66, y, 1.26), 0.034, red),
    tube(p(3.875, y, 0.83), p(4.115, y, 0.83), 0.066, black),
  ]);
}
