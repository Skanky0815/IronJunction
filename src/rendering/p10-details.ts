import { mountainPlateZ, mountainPlateY } from '../shared/p10-geometry';
import { sidePrism } from './g3-shapes';
import { P10 as g } from '../shared/s3-geometry';
import { G3 as c, g3Part } from './g3-spec';
import { point as p } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { cab } from './s3-body';
import { sideCabWindow, ovalFrontWindow } from './s3-cab-window';
import { paintedInside } from './cab-interior';
import { lining, cylinderLining } from './prussian-tank-lining';
import { PLATE_COLOR } from './loco-plates';

export function mountainCab() {
  const shell = cab(true).filter((part) => !part.id.startsWith('g3:cab-wall:'));
  return [
    ...shell.map((part) => ({ ...part, origin: p(0, 0, g.cabLift) })),
    ...[-1, 1].map(cabSide),
  ];
}
function mountainFront(s: number) {
  const jamb = (a: number, b: number) =>
    box(-0.38, s > 0 ? a : -b, 2.447, 0.06, b - a, 0.806, c.green);
  return [
    ...paintedInside(
      [
        jamb(0.694, 0.95),
        jamb(1.27, 1.31),
        box(-0.38, s > 0 ? 0.65 : -1.31, 1.21, 0.06, 0.66, 0.39, c.green),
      ],
      'xMin',
    ),
    ...ovalFrontWindow(s, 0.95, 1.27),
  ];
}
function cabSide(s: number) {
  const y = s * 1.33;
  const panel = (x: number, w: number, z: number, h: number) =>
    box(x, y - 0.02, z, w, 0.04, h, c.green);
  return g3Part(
    'cab-wall:' + s,
    [
      ...paintedInside(
        [
          panel(-2.06, 1.74, 1.21, 1.3),
          panel(-2.06, 1.74, 3.19, 0.193),
          panel(-2.06, 0.315, 2.51, 0.68),
          panel(-1.325, 0.26, 2.51, 0.68),
          panel(-0.625, 0.305, 2.51, 0.68),
        ],
        s > 0 ? 'yMin' : 'yMax',
      ),
      ...sideCabWindow(-1.535, s, false, 0.42, 0.68),
      ...sideCabWindow(-0.845, s, true, 0.44, 0.68),
      ...mountainFront(s),
      ...lining(-1.98, -0.4, s * 1.355, 1.29, 2.324),
      tube(p(-2.06, y, 2.404), p(-0.32, y, 2.404), 0.023, c.greenLight),
      tube(p(-2.08, y, 1.21), p(-2.08, y, 2.41), 0.021, c.brass),
    ],
    'engine',
    p(0, 0, g.cabLift),
  );
}
export function crossTank() {
  const x = (g.drivers[0] + g.drivers[1]) / 2;
  const at = (y: number) => p(x, y, 1.67);
  return [
    ...[-1, 1].map((s) =>
      box(
        x - 0.055,
        s * 0.94 - 0.04,
        1.85,
        0.11,
        0.08,
        g.runningBoardZ - 1.906,
        c.red,
      ),
    ),
    tube(at(-1.13), at(1.13), 0.213, c.red),
    ...[-1, 1].map((s) => tube(at(s * 1.13), at(s * 1.17), 0.174, c.darkRed)),
  ];
}
export function equipment(s: number) {
  const y = s * 1.13;
  return [
    box(-2.09, y - 0.06, 1.03, 2.04, 0.12, 0.107, c.red),
    ...[-2.04, -0.14].map((x) =>
      box(x, y - 0.045, 1.12, 0.07, 0.09, g.cabLift, c.red),
    ),
    ...reservoir(s, -1.89, -0.025, 0.87, 0.183),
    ...reservoir(s, 0.61, 1.54, g.runningBoardZ - 0.255, 0.173),
    ...[0.72, 1.43].map((x) =>
      box(x, y - 0.03, g.runningBoardZ - 0.14, 0.06, 0.06, 0.095, c.red),
    ),
  ];
}
function reservoir(s: number, x: number, end: number, z: number, r: number) {
  const at = (u: number) => p(u, s * 1.13, z);
  return [
    tube(at(x), at(end), r, c.red),
    ...[x + 0.08, end - 0.11].map((u) =>
      tube(at(u), at(u + 0.03), r + 0.009, c.darkRed),
    ),
  ];
}
export function mountainCylinder(s: number) {
  const { x, y } = g.cylinder;
  const at = (d: number, z = g.radius) => p(x + d, s * y, z);
  const r = 0.425;
  return g3Part('cylinder:' + s, [
    tube(at(-0.49), at(0.49), r, c.green),
    ...[-0.51, 0.455].map((d) =>
      tube(at(d), at(d + 0.055), r + 0.015, c.black),
    ),
    tube(at(0.51), at(0.59), 0.355, c.black),
    tube(at(0.59), at(0.68), 0.095, c.gearSteel),
    box(x - 0.465, s * y - 0.305, 1.08, 0.93, 0.61, 0.5, c.green),
    tube(at(-0.49, 1.575), at(0.49, 1.575), 0.294, c.green),
    ...[-0.53, 0.49].map((d) =>
      tube(at(d, 1.575), at(d + 0.04, 1.575), 0.298, c.black),
    ),
    tube(at(0.53, 1.575), at(0.68, 1.575), 0.195, c.green),
    ...cylinderPanel(x, s),
    ...slideSupport(x, s * y),
  ]);
}
function cylinderPanel(x: number, s: number) {
  const y = s * 1.59;
  return [
    ...sidePrism(
      [
        [x - 0.45, 0.62],
        [x - 0.45, 1.37],
        [x - 0.35, 1.47],
        [x + 0.35, 1.47],
        [x + 0.45, 1.37],
        [x + 0.45, 0.62],
        [x + 0.35, 0.52],
        [x - 0.35, 0.52],
      ],
      Math.min(s * 1.33, y),
      Math.max(s * 1.33, y),
      c.green,
    ),
    ...cylinderLining(x - 0.395, x + 0.395, y + s * 0.005, 0.575, 1.415),
    tube(p(x, y, 1.14), p(x, y + s * 0.04, 1.14), 0.096, c.greenLight),
  ];
}
function slideSupport(x: number, y: number) {
  return [
    box(
      x - 0.435,
      y - 0.19,
      1.81,
      0.87,
      0.38,
      g.runningBoardZ - 1.865,
      c.black,
    ),
    ...[0.74, 0.995].map((z) =>
      box(x - 1.71, y - 0.055, z, 1.23, 0.11, 0.036, c.gearSteel),
    ),
    box(x - 1.7, y - 0.06, 0.735, 0.045, 0.12, 0.65, c.black),
  ];
}
export function cylinderCover(s: number) {
  const x = g.cylinder.x;
  return [...apron(s, x), ...makerPlate(s, x), ...boilerFittings(s, x)];
}
function boilerFittings(s: number, x: number) {
  const rail = g.boilerZ + 0.47,
    vents = g.boilerZ + 0.56;
  return [
    ...[0.12, 0.41, 0.7, 0.99, 1.28].map((u) =>
      tube(p(u, s * 0.87, vents), p(u, s * 0.917, vents), 0.054, c.black),
    ),
    ...[-0.14, 1.6, 4.7, 7.3, 10.12].map((u) =>
      tube(p(u, s * 0.77, rail), p(u, s * 1.02, rail), 0.021, c.greenLight),
    ),
    tube(
      p(10.12, s * 0.72, g.boilerZ - 0.61),
      p(10.12, s * 1.02, g.boilerZ - 0.61),
      0.024,
      c.greenLight,
    ),
    box(
      x - 0.23,
      s * (mountainPlateY - 0.027) - 0.02,
      mountainPlateZ - 0.12,
      0.46,
      0.04,
      0.24,
      c.black,
    ),
  ];
}
function platePoint(s: number, x: number, h: number, inset: number) {
  return p(x, s * (1.055 - 0.96 * h - inset), g.runningBoardZ + 0.245 + h);
}
function apron(s: number, x: number) {
  const edge = (dx: number) => [
    platePoint(s, x + dx, -0.245, 0.014),
    platePoint(s, x + dx, 0.285, 0.014),
    p(x + dx, s * 0.52, g.runningBoardZ + 0.53),
    p(x + dx, s * 0.52, g.runningBoardZ),
  ];
  const a = edge(s * 0.435),
    b = edge(-s * 0.435);
  return [
    surface(a, c.black),
    surface([...b].reverse(), c.black),
    ...a.map((v, i) => {
      const j = (i + 1) % 4;
      return surface([v, b[i], b[j], a[j]], c.black);
    }),
  ];
}
function makerPlate(s: number, x: number) {
  return [1, 0.88].map((r) =>
    surface(
      Array.from({ length: 24 }, (_, i) => {
        const a = (-s * i * Math.PI) / 12;
        return platePoint(
          s,
          x + 0.139 * r * Math.cos(a),
          0.075 + 0.069 * r * Math.sin(a),
          r === 1 ? 0.009 : 0.005,
        );
      }),
      r === 1 ? PLATE_COLOR : c.black,
    ),
  );
}
