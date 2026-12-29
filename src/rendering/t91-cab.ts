import { paintedInside } from './cab-interior';
import { point as p, type Vec3 } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { T11 as c, t11Part } from './t11-spec';
import { CAB_GLASS_ALPHA } from './p8-cab-front';
import { gables } from './t11-cab-roof';

const front = -1.88;
type Pane = (u: number, z: number, depth: number) => Vec3;
function opening(
  at: Pane,
  half: number,
  bottom: number,
  top: number,
  r: number,
  glazed = true,
) {
  const points = Array.from({ length: 4 }, (_, i) => {
    const h = i === 0 || i === 3 ? half : -half,
      v = i < 2 ? top : bottom;
    const x = h - Math.sign(h) * r,
      z = v + (i < 2 ? -r : r);
    const arc = Array.from({ length: 5 }, (_, j) => {
      const a = ((i + j / 4) * Math.PI) / 2;
      return at(x + r * Math.cos(a), z + r * Math.sin(a), 0.04);
    });
    return { arc, corner: surface([at(h, v, 0.04), ...arc], c.green) };
  });
  const path = points.flatMap((q) => q.arc);
  return [
    ...points.map((q) => q.corner),
    ...(glazed ? [{ ...surface(path, c.glass), alpha: CAB_GLASS_ALPHA }] : []),
  ];
}
function frontPanes(s: number) {
  const pane =
    (y: number): Pane =>
    (u, z, d) =>
      p(front + 0.035 + d, s * y + u, z);
  const wall = (y: number, w: number, z: number, h: number) =>
    box(front, s * y - w / 2, z, 0.07, w, h, c.green);
  return [
    wall(0.05, 0.1, 2.84, 0.81),
    wall(0.623, 0.094, 2.84, 0.81),
    wall(1.195, 0.07, 2.84, 0.81),
    wall(0.338, 0.476, 2.84, 0.165),
    wall(0.338, 0.476, 3.535, 0.115),
    wall(0.915, 0.49, 3.55, 0.1),
    ...opening(pane(0.338), 0.238, 3.005, 3.535, 0.14),
    ...opening(pane(0.915), 0.245, 2.84, 3.55, 0.23),
  ];
}
export function cabFront() {
  return t11Part(
    'cab-wall:1',
    paintedInside(
      [
        box(front, -1.23, 1.56, 0.07, 2.46, 1.28, c.green),
        ...[-1, 1].flatMap(frontPanes),
        ...gables(front),
      ],
      'xMin',
    ),
  );
}
export function cabSide(s: number) {
  const y = s * 1.235;
  const wall = (x: number, z: number, w: number, h: number) =>
    box(x, y - 0.035, z, w, 0.07, h, c.green);
  const pane =
    (x: number): Pane =>
    (u, z, d) =>
      p(x + u, y + s * d, z);
  return t11Part(
    'cab-side:' + s,
    paintedInside(
      [
        wall(-4.245, 1.56, 0.535, 2.09),
        wall(-3.71, 3.54, 1.83, 0.11),
        wall(-2.99, 1.56, 1.11, 1.11),
        wall(-2.53, 2.67, 0.126, 0.87),
        wall(-2.404, 2.67, 0.38, 0.085),
        wall(-2.024, 2.67, 0.144, 0.87),
        ...opening(pane(-3.12), 0.59, 2.67, 3.54, 0.12, false),
        ...opening(pane(-2.214), 0.19, 2.755, 3.54, 0.165),
        ...handrails(s),
      ],
      s > 0 ? 'yMin' : 'yMax',
    ),
  );
}
export function cabRear() {
  const x = -4.245;
  return t11Part(
    'cab-wall:0',
    paintedInside(
      [
        box(x, -1.23, 1.56, 0.07, 2.46, 1.22, c.green),
        box(x, -1.23, 3.54, 0.07, 2.46, 0.11, c.green),
        box(x, -0.62, 2.78, 0.07, 1.24, 0.76, c.green),
        ...[-1, 1].flatMap((s) => [
          box(x, s * 1.155 - 0.075, 2.78, 0.07, 0.15, 0.76, c.green),
          ...opening(
            (u, z, d) => p(x + 0.035 - d, s * 0.85 + u, z),
            0.23,
            2.78,
            3.54,
            0.21,
          ),
        ]),
        ...gables(x),
      ],
      'xMax',
    ),
  );
}

function handrails(s: number) {
  return [
    ...[-3.72, -2.98].map((x) =>
      tube(p(x, s * 1.306, 1.56), p(x, s * 1.306, 2.705), 0.021, c.steel),
    ),
    tube(p(-2.92, s * 1.31, 2.645), p(-1.97, s * 1.31, 2.645), 0.018, c.steel),
  ];
}
