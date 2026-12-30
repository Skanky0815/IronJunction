import { point as p, type Vec3 } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { T11, t11Part } from './t11-spec';
import { t11CabRoof } from './t11-cab-roof';
import { CAB_GLASS_ALPHA } from './p8-cab-front';

const { black, green, greenLight } = T11;
const sill = 2.805;
const eave = 3.88;
const width = (z: number) => 1.34 - (0.11 * (z - sill)) / (eave - sill);
const outer = (s: number, points: Vec3[], color: number) =>
  surface(s > 0 ? [...points].reverse() : points, color);
function pane(s: number, x: number, w: number) {
  const at = (u: number, z: number) => p(u, s * width(z), z);
  const lo = 2.915,
    hi = 3.69,
    r = 0.065;
  const points = [
    [x + w - r, hi - r],
    [x + r, hi - r],
    [x + r, lo + r],
    [x + w - r, lo + r],
  ];
  const glass = [at(x, lo), at(x + w, lo), at(x + w, hi), at(x, hi)];
  return [
    { ...outer(s, glass, T11.glass), alpha: CAB_GLASS_ALPHA },
    ...points.flatMap(([u, z], i) => {
      const corner = (j: number) =>
        at(
          u + r * Math.cos(((i + j) * Math.PI) / 2),
          z + r * Math.sin(((i + j) * Math.PI) / 2),
        );
      const a = at(u + (i === 0 || i === 3 ? r : -r), z + (i < 2 ? r : -r));
      const arc = [0, 0.5, 1].map(corner);
      return [surface([a, ...(s > 0 ? arc : arc.reverse())], green)];
    }),
    ...[x, x + w].map((u) => tube(at(u, lo), at(u, hi), 0.016, greenLight)),
    ...[lo, hi].map((z) => tube(at(x, z), at(x + w, z), 0.016, greenLight)),
  ];
}
function upperWall(s: number) {
  const wall = (a: number, b: number, z: number, h: number) =>
    outer(
      s,
      [
        p(a, s * width(z), z),
        p(b, s * width(z), z),
        p(b, s * width(h), h),
        p(a, s * width(h), h),
      ],
      green,
    );
  return [
    wall(-5.54, -5.24, sill, eave),
    wall(-5.24, -3.1, 3.69, eave),
    wall(-4.52, -3.1, sill, 2.915),
    wall(-4.52, -4.41, 2.915, 3.69),
    wall(-3.96, -3.69, 2.915, 3.69),
    wall(-3.22, -3.1, 2.915, 3.69),
    ...pane(s, -4.41, 0.45),
    ...pane(s, -3.69, 0.47),
    box(-4.47, s * 1.335 - 0.105, 3.68, 0.56, 0.21, 0.038, black),
    tube(p(-4.47, s * 1.43, 3.69), p(-4.47, s * 1.27, 3.39), 0.015, greenLight),
  ];
}
export function borsigSide(s: number) {
  const y = s * 1.34;
  return t11Part('cab-side:' + s, [
    box(-5.54, Math.min(y, s * 1.21), 1.56, 0.3, 0.13, 1.245, green),
    box(-4.52, Math.min(y, s * 1.21), 1.56, 1.42, 0.13, 1.245, green),
    ...upperWall(s),
    ...[-5.54, -3.1].flatMap((x) => [
      surface(
        [p(x, s * 1.23, sill), p(x, y, sill), p(x, s * 1.23, eave)],
        green,
      ),
    ]),
    ...[-5.25, -4.51].flatMap((x) => [
      tube(p(x, s * 1.39, 1.56), p(x, s * 1.39, 2.81), 0.021, greenLight),
      tube(p(x, s * 1.39, 2.81), p(x, s * 1.26, 3.64), 0.021, greenLight),
    ]),
    box(-4.52, y - 0.035, 2.77, 1.42, 0.07, 0.035, greenLight),
  ]);
}
export function borsigRoof() {
  return t11Part('cab-roof', [
    ...t11CabRoof(-5.62, -2.99, 1.31, eave, 0.25),
    ...[-1, 1].map((s) =>
      tube(p(-5.62, s * 1.31, eave), p(-2.99, s * 1.31, eave), 0.028, black),
    ),
    box(-4.94, -0.47, 4.09, 1.32, 0.94, 0.085, black),
    ...t11CabRoof(-4.99, -3.57, 0.53, 4.175, 0.033),
  ]);
}
