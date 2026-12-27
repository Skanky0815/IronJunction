import { P32 } from '../shared/s1-geometry';
import { G3 as c, g3Part } from './g3-spec';
import { point } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';

export const compoundBoard = [
  [0.4, 1.23],
  [0.55, 1.23],
  [0.76, 1.43],
  [5.01, 1.43],
  [5.12, 1.4],
  [5.29, 1.25],
  [5.39, 1.23],
  [6.38, 1.23],
  [6.59, 1.19],
  [P32.front - 0.076, 1.19],
];

export function compoundCylinder(s: number) {
  const { radius: z, cylinders } = P32;
  const r = cylinders[s > 0 ? 0 : 1] / 2 + 0.07;
  const y = s * 1.14;
  const at = (x: number) => point(x, y, z);
  return [
    tube(at(3.24), at(4.12), r, c.greenLight),
    ...[3.26, 4.05].map((x) => tube(at(x), at(x + 0.045), r + 0.01, c.lining)),
    tube(at(4.12), at(4.2), r * 0.9, c.black),
    tube(at(4.2), at(4.78), 0.048, c.gearSteel),
    box(3.26, y - 0.21, 1.02, 0.82, 0.42, 0.35, c.green),
    tube(point(3.27, y, 1.21), point(4.08, y, 1.21), 0.19, c.green),
    ...[z - 0.12, z + 0.1].map((h) =>
      box(2.2, y - 0.06, h, 1.05, 0.12, 0.035, c.gearSteel),
    ),
    tube(point(3.9, y, z - r + 0.02), point(3.9, y, 0.48), 0.033, c.brass),
  ];
}

function exhaust(s: number) {
  const path = [
    [4.0, 1.08, 1.56],
    [4.72, 1.08, 1.56],
    [5.48, 1.05, 1.59],
    [5.66, 0.97, 1.68],
    [5.77, 0.86, 1.86],
    [5.82, 0.65, 2.1],
  ].map(([x, y, z]) => point(x, y * s, z));
  return [
    ...path.slice(1).map((b, i) => tube(path[i], b, 0.108, c.black)),
    ...path
      .slice(1, -1)
      .map((p) =>
        tube(
          { ...p, x: p.x - 0.035 },
          { ...p, x: p.x + 0.035 },
          0.111,
          c.black,
        ),
      ),
    tube(
      point(4.51, s * 1.08, 1.56),
      point(4.57, s * 1.08, 1.56),
      0.13,
      c.black,
    ),
  ];
}

const cross = [
  [0, 2.73],
  [0.34, 2.66],
  [0.65, 2.43],
  [0.86, 2.1],
  [0.97, 1.43],
];
function conduit(s: number) {
  const ring = (x: number) => cross.map(([y, z]) => point(x, s * y, z));
  const a = ring(3.49),
    b = ring(3.91);
  return [
    ...a.slice(1).map((p, i) => surface([a[i], p, b[i + 1], b[i]], c.green)),
    ...[a, b].flatMap((row) =>
      row
        .slice(1)
        .map((p, i) =>
          surface(
            [
              row[i],
              p,
              { ...p, y: p.y * 0.72, z: p.z - 0.1 },
              { ...row[i], y: row[i].y * 0.72, z: row[i].z - 0.1 },
            ],
            c.green,
          ),
        ),
    ),
    ...exhaust(s),
  ];
}
export function compoundPipes() {
  return g3Part('compound-pipes', [
    ...[-1, 1].flatMap(conduit),
    tube(point(2.58, 0, 2.77), point(3.7, 0, 2.77), 0.1, c.green),
    tube(point(3.7, 0, 2.77), point(3.7, 0, 2.59), 0.11, c.green),
  ]);
}
