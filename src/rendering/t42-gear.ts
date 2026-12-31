import { flatRod } from './flat-rod';
import { point as p } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T11 as c, t11Part } from './t11-spec';
import { cityLayouts } from './t11-layout';
import { t11Wheel } from './t11-wheel';
import { t11Phase } from './t11-kinematics';
import { extrude } from './t11-tank-body';

const g = cityLayouts.t42;
const { radius: r, runnerRadius: rr, leadingAxle: rear } = g;
const [drive, front] = g.axles;
const { red, darkRed, black, green, motion } = c;
const sides = [-1, 1];
export function halleGear(angle: number, moving: boolean) {
  return sides.flatMap((s) => [
    ...g.axles.flatMap((x) =>
      t11Wheel(x, r, s, true, angle, !moving, x === drive),
    ),
    ...t11Wheel(rear, rr, s, false, (angle * r) / rr, !moving, false),
    rods(s, angle),
  ]);
}
function rods(s: number, angle: number) {
  const a = t11Phase(s, angle),
    y = s * 1.12;
  const dx = (g.stroke / 2) * Math.cos(a),
    z = r + (g.stroke / 2) * Math.sin(a);
  const pin = p(drive + dx, y, z),
    head = p(pin.x + Math.sqrt(2.31 ** 2 - (z - 0.814) ** 2), y, 0.814);
  return t11Part('connecting-rod:' + s, [
    ...g.axles.map((x) =>
      tube(
        p(x + dx, s * 0.8, z),
        p(x + dx, s * (x === drive ? 1.196 : 1.021), z),
        0.073,
        motion,
      ),
    ),
    flatRod(p(pin.x, s * 0.965, z), p(front + dx, s * 0.965, z), 0.046, motion),
    flatRod(pin, head, 0.052, motion),
    tube(head, p(2.97, y, 0.814), 0.034, c.steel),
    box(head.x - 0.079, y - 0.059, 0.744, 0.158, 0.118, 0.14, motion),
    tube(p(pin.x, s * 1.193, z), p(pin.x, s * 1.21, z), 0.056, c.steel),
  ]);
}
function runningBoard(x: number, length: number, halfWidth: number) {
  return {
    ...box(x, -halfWidth, 1.173, length, 2 * halfWidth, 0.062, red),
    faceStyles: {
      zMax: { color: black, material: 'locomotivePaint' as const },
    },
  };
}
export function halleFrame() {
  return t11Part('frame', [
    runningBoard(-4.18, 5.21, 1.4),
    runningBoard(1.03, 3.15, 1.329),
    box(-4.195, -1.33, 0.9, 0.16, 2.66, 0.28, red),
    ...sides.flatMap(frameSide),
    ...[...g.axles, rear].map((x) => {
      const z = x === rear ? rr : r;
      return tube(p(x, -0.84, z), p(x, 0.84, z), 0.084, darkRed);
    }),
  ]);
}
function frameSide(s: number) {
  const y = s * 0.536;
  return [
    box(-4.07, y - 0.06, 0.535, 8.14, 0.12, 0.638, red),
    ...[...g.axles, rear].map((x) =>
      box(
        x - 0.18,
        y - 0.09,
        (x === rear ? rr : r) - 0.19,
        0.36,
        0.18,
        0.436,
        darkRed,
      ),
    ),
    box(-4.15, s * 1.084 - 0.266, 0.876, 1.476, 0.532, 0.297, red),
    tube(p(-3.65, s * 0.66, 0.681), p(-3.65, s * 1.17, 0.681), 0.198, red),
    ...[-3.39, -2.84].map((x) =>
      tube(p(x, s * 1.35, 0.88), p(x, s * 1.46, 0.325), 0.026, red),
    ),
    ...[0.325, 0.712].map((z) =>
      box(-3.42, s * 1.45 - 0.114, z, 0.61, 0.228, 0.045, black),
    ),
    tube(p(3.96, s * 0.72, 0.97), p(3.96, s * 0.72, 0.1), 0.033, black),
    tube(p(-2.69, s * 0.951, 0.81), p(-2.51, s * 0.951, 1.067), 0.034, red),
    tube(p(-2.51, s * 0.951, 1.067), p(-1.32, s * 0.951, 1.17), 0.034, red),
    box(-1.72, s * 0.68 - 0.065, 0.551, 1.04, 0.13, 0.091, darkRed),
    box(-1.69, s * 0.68 - 0.065, 0.825, 1.04, 0.13, 0.064, red),
  ];
}
export function halleCylinder(s: number) {
  const y = s * 1.12;
  return t11Part('cylinder:' + s, [
    box(2.886, s * 0.79 - 0.19, 0.52, 0.79, 0.38, 0.65, red),
    tube(p(2.865, y, 0.814), p(3.696, y, 0.814), 0.303, black),
    ...[2.822, 3.657].map((x) =>
      tube(p(x, y, 0.814), p(x + 0.075, y, 0.814), 0.316, black),
    ),
    box(2.887, y - 0.238, 1.038, 0.78, 0.476, 0.135, black),
    ...[0.67, 0.918].map((z) =>
      box(1.74, y - 0.044, z, 1.147, 0.088, 0.04, motion),
    ),
    tube(p(1.76, y, 0.67), p(1.76, y, 1.175), 0.034, red),
    tube(p(3.712, y, 0.814), p(3.913, y, 0.814), 0.065, black),
  ]);
}
export function splashGuard(s: number) {
  const arc = Array.from({ length: 17 }, (_, i): [number, number] => {
    const a = 0.528 + (i * (Math.PI - 1.056)) / 16;
    return [front + 0.926 * Math.cos(a), r + 0.926 * Math.sin(a)];
  });
  const outer = s * 1.023,
    inner = s * 0.656;
  return t11Part('splash-guard:' + s, [
    ...extrude(arc, Math.min(inner, outer), 0.367, green),
    ...guardRib(s, outer),
  ]);
}

function guardRib(s: number, outer: number) {
  return Array.from({ length: 16 }, (_, i) => {
    const edge = (j: number) =>
      p(
        front + 0.69 * Math.cos(0.73 + (j * (Math.PI - 1.46)) / 16),
        outer + s * 0.009,
        r + 0.69 * Math.sin(0.73 + (j * (Math.PI - 1.46)) / 16),
      );
    return tube(edge(i), edge(i + 1), 0.013, c.greenLight);
  });
}
