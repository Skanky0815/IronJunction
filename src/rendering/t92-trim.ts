import { point as p, type Vec3 } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { T11 as c, t11Part } from './t11-spec';
import { lining, prussianLine } from './prussian-tank-lining';
import { t11BunkerRear } from './t11-bunker-profile';
import { cityExtension } from './t11-layout';

function bunkerBorder(s: number) {
  const rear = (z: number) => t11BunkerRear(z) - cityExtension('t92') + 0.08;
  const at = (x: number, z: number) => p(x, 1.3 * s, z);
  const bottom = at(rear(1.65) + 0.085, 1.65);
  return prussianLine([
    bottom,
    at(-4.06, 1.65),
    at(-3.99, 1.72),
    at(-3.99, 2.54),
    at(-4.06, 2.61),
    at(rear(2.61) + 0.085, 2.61),
    at(rear(2.53), 2.53),
    at(rear(1.73), 1.73),
    bottom,
  ]);
}
function sideTrim(s: number) {
  const at = (x: number, z: number) => p(x, 1.145 * s, z);
  return t11Part('mainz-trim:' + s, [
    ...lining(-1.8, 2.02, 1.253 * s, 1.65, 2.545),
    ...lining(-2.906, -1.96, 1.28 * s, 1.65, 2.545),
    ...bunkerBorder(s),
    tube(at(-1.88, 2.788), at(2.03, 2.788), 0.018, c.black),
    ...[-1.78, -0.52, 0.86, 1.98].map((x) =>
      tube(at(x, 2.645), at(x, 2.8), 0.017, c.green),
    ),
    tube(p(-2.92, 1.309 * s, 2.68), p(-1.94, 1.309 * s, 2.68), 0.016, c.green),
    ...[-2.9, -1.96].map((x) =>
      tube(p(x, 1.25 * s, 2.68), p(x, 1.32 * s, 2.68), 0.017, c.green),
    ),
  ]);
}
function upperLamp() {
  const at = (x: number) => p(x, 0, 3.015);
  return t11Part('mainz-top-lamp', [
    box(4.095, -0.07, 2.8, 0.21, 0.14, 0.052, c.black),
    tube(p(4.225, 0, 2.84), p(4.225, 0, 2.94), 0.038, c.black),
    tube(at(4.14), at(4.31), 0.145, c.black),
    tube(at(4.31), at(4.335), 0.12, 0xd7ded3),
    tube(p(4.225, 0, 3.14), p(4.225, 0, 3.265), 0.04, c.black),
  ]);
}
function smokeSheet(s: number) {
  const edge = (x: number, j: number) =>
    j < 0
      ? p(x, s * 0.97, c.cabFloorZ)
      : p(x, s * 0.756 * Math.cos(j * 0.17), 2.18 + 0.69 * Math.sin(j * 0.17));
  const face = (points: Vec3[], flip: boolean) =>
    surface(flip ? points.reverse() : points, c.black);
  return [
    ...[-1, 0, 1, 2, 3, 4].map((i) =>
      face(
        [edge(3.12, i), edge(4.16, i), edge(4.16, i + 1), edge(3.12, i + 1)],
        s > 0,
      ),
    ),
    ...[3.12, 4.16].flatMap((x) => {
      const flip = s > 0 !== x > 4;
      return [
        face(
          [p(x, s * 0.44, 1.56), edge(x, -1), edge(x, 0), p(x, s * 0.44, 2.18)],
          flip,
        ),
        ...[0, 1, 2, 3, 4].map((i) =>
          face([p(x, 0, 2.105), edge(x, i), edge(x, i + 1)], flip),
        ),
      ];
    }),
  ];
}
function smokeSide(s: number) {
  const at = (x: number, y: number, z: number) => p(x, s * y, z);
  const rib = (x: number) =>
    tube(at(x, 0.64, 2.52), at(x, 0.858, 2.52), 0.019, c.black);
  return t11Part('mainz-smoke-side:' + s, [
    ...smokeSheet(s),
    box(3.47, s * 0.815 - 0.037, 1.97, 0.36, 0.074, 0.14, c.black),
    rib(3.29),
    rib(3.97),
    tube(at(3.18, 0.858, 2.52), at(4.08, 0.858, 2.52), 0.017, c.black),
  ]);
}
export const mainzTrim = () => [
  sideTrim(-1),
  sideTrim(1),
  smokeSide(-1),
  smokeSide(1),
  upperLamp(),
];
