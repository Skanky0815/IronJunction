import {
  S3 as g,
  S4,
  expressGeometry,
  type ExpressKey,
  s3Lamp,
  s3LampStand,
  compoundApronZ,
} from '../shared/s3-geometry';
import { frontPlinth } from './s101-fittings';
import { tenCylinder, tenFrame, tenFrontCover } from './s10-details';
import { point } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { G3 as c, g3Part } from './g3-spec';
import { axles } from './g3-wheels';
import { sidePrism } from './g3-shapes';
import { squareHandleLamp } from './loco-lamp-shapes';
import { ends } from './g3-frame';

export function line(path: number[][], y: number, color: number, r: number) {
  const at = (i: number) => point(path[i][0], y, path[i][1]);
  return path.slice(1).map((_, i) => tube(at(i), at(i + 1), r, color));
}
export { wheels } from './s3-motion';
function cylinder(s: number, hot: boolean, compound: boolean, ten: boolean) {
  const at = (x: number) => point(x, s * 1.155, 0.99),
    r = compound ? 0.395 : hot ? 0.354 : s > 0 ? 0.31 : 0.404;
  return g3Part('cylinder:' + s, [
    tube(at(5.17), at(6.02), r, c.green),
    ...[5.16, 5.98].map((x) => tube(at(x), at(x + 0.055), r + 0.015, c.black)),
    tube(at(6.03), at(6.1), r * 0.84, c.black),
    tube(at(6.09), at(6.17), 0.09, c.gearSteel),
    box(5.22, s * 1.15 - 0.235, 1.17, 0.73, 0.47, hot ? 0.34 : 0.45, c.green),
    ...[0.855, 1.11].map((z) =>
      box(3.89, s * 1.155 - 0.055, z, 1.31, 0.11, 0.036, c.gearSteel),
    ),
    box(3.9, s * 1.155 - 0.06, 0.85, 0.045, 0.12, 0.65, c.black),
    ...(ten
      ? tenCylinder(s, compound)
      : [
          tube(
            point(5.6, s * 0.5, 1.92),
            point(5.6, s * 1.12, 1.43),
            0.12,
            c.black,
          ),
        ]),
  ]);
}
function cover(x: number, s: number, r: number) {
  const arc = Array.from({ length: 19 }, (_, i): [number, number] => {
    const a = 0.54 + (i * (Math.PI - 1.08)) / 18;
    return [x + (r + 0.1) * Math.cos(a), r + (r + 0.1) * Math.sin(a)];
  });
  const p = (i: number, y: number) => point(arc[i][0], y * s, arc[i][1]);
  return [
    ...(x < 0
      ? [
          surface(
            arc.map((_, i) => p(i, 0.66)),
            c.green,
          ),
        ]
      : []),
    ...sidePrism(arc, 0.893 * s, 0.925 * s, c.green),
    ...arc
      .slice(1)
      .map((_, i) =>
        surface(
          [p(i, 0.66), p(i, 0.893), p(i + 1, 0.893), p(i + 1, 0.66)],
          c.green,
        ),
      ),
  ];
}
const stepped = [
  [-2.08, 1.21],
  [-1.42, 1.21],
  [-1.31, 1.24],
  [-1.03, 1.55],
  [-0.91, 1.59],
  [3, 1.59],
  [3.12, 1.61],
  [3.19, 1.72],
  [5.01, 1.72],
  [5.12, 1.86],
  [6.58, 1.86],
  [6.63, 1.53],
  [6.74, 1.43],
  [7.12, 1.43],
  [7.2, 1.23],
  [7.5, 1.19],
];
const halle = [
  ...stepped.slice(0, 6),
  [3.34, 1.59],
  [3.43, 1.73],
  [5.01, 1.73],
  [5.09, 1.86],
  ...stepped.slice(10),
];
const cologne = [
  ...stepped.slice(0, 4),
  [-0.86, 1.73],
  [7.58, 1.73],
  [7.61, 1.34],
  [7.68, 1.23],
  [7.76, 1.19],
  [8.22, 1.19],
];
const straight = [
  ...stepped.slice(0, 5),
  [7.06, 1.59],
  [7.08, 1.29],
  [7.12, 1.22],
  [7.19, 1.19],
  [S4.front, 1.19],
];
const hannover = [
  ...stepped.slice(0, 5),
  [2.05, 1.59],
  [2.15, 1.55],
  [2.3, 1.4],
  [2.4, 1.38],
  [7.24, 1.38],
  [7.32, 1.19],
  [7.5, 1.19],
];
function boards(s: number, family: ExpressKey) {
  if (family === 's10' || family === 's101')
    return tenBoard(expressGeometry[family], s);
  const edge = {
    s3: stepped,
    s4: straight,
    s51: hannover,
    s52: halle,
    s6: cologne,
  }[family];
  const p = (i: number, y: number, d = 0) =>
    point(edge[i][0], s * y, edge[i][1] + d);
  return edge
    .slice(1)
    .flatMap((_, i) => [
      surface(
        [p(i, 0.91), p(i, 1.35), p(i + 1, 1.35), p(i + 1, 0.91)],
        c.black,
      ),
      surface(
        [
          p(i, 1.35),
          p(i, 1.35, -0.087),
          p(i + 1, 1.35, -0.087),
          p(i + 1, 1.35),
        ],
        c.red,
      ),
    ]);
}
function frameSide(s: number, family: ExpressKey) {
  const { drivers, front, leading } = expressGeometry[family];
  const y = s * 0.53;
  const length = family.startsWith('s10')
    ? front - 6.56
    : family === 's6'
      ? 1.66
      : family === 's4'
        ? 1.3
        : 0.94;
  const guard = family === 's4' ? 7.63 : front - 0.27;
  return [
    box(g.joint, y - 0.065, 1.1, 5.25, 0.13, 0.32, c.red),
    ...drivers.map((x) =>
      box(x - 0.18, y - 0.065, 0.8, 0.36, 0.13, 0.31, c.darkRed),
    ),
    box(3.17, y - 0.065, 1.08, 3.34, 0.13, 0.32, c.red),
    box(
      6.51,
      y - 0.065,
      1.08,
      family === 's101' ? 0.25 : length,
      0.13,
      0.08,
      c.red,
    ),
    box(leading[0] - 0.55, y - 0.06, 0.51, 3.18, 0.12, 0.21, c.darkRed),
    box(guard, s * 0.76 - 0.045, 0.11, 0.085, 0.09, 1, c.red),
  ];
}
function side(s: number, family: ExpressKey) {
  const { drivers, radius } = expressGeometry[family];
  return [
    ...frameSide(s, family),
    ...boards(s, family),
    ...(family === 's10' ? [] : drivers.flatMap((x) => cover(x, s, radius))),
    ...(family === 's10' || family === 's101'
      ? tenFrame(s, expressGeometry[family])
      : underCab(s)),
    ...brakes(
      s,
      drivers.map((x) => x + radius - 0.99),
    ),
  ];
}
function underCab(s: number) {
  return [
    ...[-0.26, 0.19].map((x) =>
      box(x, s * 1.03 - 0.052, 1.39, 0.06, 0.104, 0.135, c.darkRed),
    ),
    tube(
      point(-0.34, s * 1.03, 1.29),
      point(0.27, s * 1.03, 1.29),
      0.139,
      c.red,
    ),
  ];
}
function brakes(s: number, drivers: number[]) {
  return [
    ...drivers.flatMap((x) => [
      box(x + 1.01, s * 0.78 - 0.08, 0.79, 0.07, 0.16, 0.39, c.black),
      tube(
        point(x + 0.93, s * 0.92, 0.39),
        point(x + 1.04, s * 0.92, 1.42),
        0.03,
        c.darkRed,
      ),
    ]),
    tube(
      point(-1.7, s * 0.93, 0.37),
      point(drivers.length === 3 ? drivers[2] + 0.94 : 2.9, s * 0.93, 0.37),
      0.026,
      c.darkRed,
    ),
  ];
}
function lamps(x: number, family?: ExpressKey) {
  return [-1, 1].flatMap((s) => {
    const { y, z } = s3Lamp(Math.sign(x), s, family);
    return squareHandleLamp(x, y, z, s3LampStand);
  });
}

export function frame(family: ExpressKey) {
  const ten = family.startsWith('s10'),
    hot = family === 's4' || family === 's6' || ten,
    compound = family === 's51';
  const { drivers, rear, front, leading, radius } = expressGeometry[family],
    dx = ten ? expressGeometry[family].cylinder.x - 5.6 : leading[0] - 4.5;
  return [
    g3Part('frame', [
      ...axles(drivers, radius),
      ...axles(leading, 0.5),
      box(5.36 + dx, -0.62, 0.7, 0.48, 1.24, 0.4, c.darkRed),
      ...[-1, 1].flatMap((s) => side(s, family)),
      ...(family === 's10' || family === 's101'
        ? tenApron(expressGeometry[family])
        : frontApron(hot, compound, family === 's6')),
      ten
        ? box(front - 2.43, -0.5, 1.26, 0.94, 1, 1.1, c.black)
        : saddle(5.2 + dx, dx),
      box(-2.11, -0.145, 0.92, 0.35, 0.29, 0.12, c.black),
    ]),
    ...[-1, 1].map((s) => ({
      ...cylinder(s, hot, compound || family === 's101', ten),
      origin: point(dx, 0, radius - 0.99),
    })),
    ...frameEnds(family, front, rear),
  ];
}
function frameEnds(family: ExpressKey, front: number, rear: number) {
  return [
    ...ends(
      1,
      front,
      0.65,
      (x) => lamps(x, family),
      family === 's101' ? compoundApronZ - 0.014 : undefined,
    ),
    ...ends(-1, rear, 0.65, (x) => lamps(x)),
  ];
}

function frontApron(hot: boolean, compound: boolean, cologne: boolean) {
  const profile = cologne
    ? cologneApron
    : compound
      ? hannoverApron
      : hot
        ? erfurtApron
        : frankfurtApron;
  return sidePrism(profile, -1.17, 1.17, c.red).map((face) => {
    const [a, b] = face.points;
    const top = b.x > a.x && face.points.some((p) => p.y !== a.y);
    return top ? { ...face, color: c.black } : face;
  });
}

const cologneApron: [number, number][] = [
  [7.02, 1.05],
  [7.02, 1.72],
  [7.58, 1.72],
  [7.61, 1.33],
  [7.68, 1.22],
  [7.76, 1.18],
  [8.18, 1.18],
  [8.18, 1.05],
];
const hannoverApron: [number, number][] = [
  [6.465, 1.05],
  [6.465, 1.37],
  [7.24, 1.37],
  [7.32, 1.18],
  [7.46, 1.18],
  [7.46, 1.05],
];
const erfurtApron: [number, number][] = [
  [6.465, 1.05],
  [6.465, 1.58],
  [7.06, 1.58],
  [7.08, 1.29],
  [7.12, 1.22],
  [7.19, 1.18],
  [7.82, 1.18],
  [7.82, 1.05],
];
const frankfurtApron: [number, number][] = [
  [6.465, 1.05],
  [6.465, 1.84],
  [6.58, 1.84],
  [6.63, 1.52],
  [6.74, 1.425],
  [7.12, 1.425],
  [7.2, 1.225],
  [7.46, 1.18],
  [7.46, 1.05],
];

type TenSpec = typeof expressGeometry.s10;
function tenBoard({ front, deck, drive, drivers }: TenSpec, s: number) {
  const high = drive === 2,
    end = front - (high ? 1.46 : 0.64),
    y = s * 1.13;
  return [
    box(-0.32, y - 0.22, deck - 0.087, end + 0.32, 0.44, 0.073, c.red),
    box(-0.32, y - 0.22, deck - 0.014, end + 0.32, 0.44, 0.014, c.black),
    ...(high
      ? drivers
          .slice(1)
          .flatMap((x) => [
            tube(
              point(x - 1.05, s * 0.75, 1.49),
              point(x - 0.62, s * 0.75, 2),
              0.052,
              c.red,
            ),
            tube(
              point(x - 1.05, s * 0.75, 1.49),
              point(x - 1.48, s * 0.75, 2),
              0.052,
              c.red,
            ),
          ])
      : [box(-0.38, y - 0.22, 1.315, 0.06, 0.44, 0.28, c.red)]),
  ];
}
function tenApron(spec: TenSpec) {
  if (spec.drive === 1) return frontPlinth();
  const { front } = spec,
    step = front - 1.46;
  return [
    ...tenFrontCover(step, front),
    ...[-1, 1].map((s) =>
      box(front - 1.6, s * 0.62 - 0.07, 1.05, 1.57, 0.14, 0.12, c.red),
    ),
  ];
}
function saddle(x: number, dx: number) {
  return box(x, -0.68, 1.26, 1.23, 1.36, dx ? 0.98 : 0.63, c.black);
}
