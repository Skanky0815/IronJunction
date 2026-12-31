import { XVIIIH as g } from '../shared/xviiih-geometry';
import type { S36Unit } from '../shared/s36-geometry';
import { tenderAnchors } from './p35n-gear';
import { point as p } from './modular/assembly';
import { standingWidth } from './xviiih-details';
import { sidePrism } from './g3-shapes';
import { box, tube } from './platform-primitives';
import {
  part,
  sides,
  black,
  steel,
  drive as base,
  motion,
  ends,
  turn,
  wheels,
  runningFrame,
  truck,
  type Bogies,
} from './s36-gear';
import { s36Paint } from './s36-paint';
import { LOCO_PAINT as c, saxonSteel } from './loco-paint';
const paint = {
  ...s36Paint('brown'),
  body: c.green,
  frame: c.red,
  frameShadow: c.darkRed,
  rearBeam: c.red,
};
const tenderPaint = { ...paint, axle: c.red };
const drive = {
  ...base,
  crankSeparation: (2 * Math.PI) / 3,
  axles: g.drive,
  radius: g.radius,
  pivotX: 5.66,
  connectingLength: 3.01,
  pistonZ: 0.98,
};
const radius = (x: number) =>
  x < g.joint ? 0.51 : x === g.trailing ? 0.63 : x > 6 ? 0.5325 : g.radius;
const pivot = (x: number) =>
  x < g.tenderCenter ? x : x < g.joint ? g.front : x > 6 ? g.leading : x;
export const xviiihLamp = (end: number, s: number) =>
  end > 0 ? p(10.21, s * 0.936, 1.65) : p(-10.53, s * 0.748, 1.74);
const profile = {
  g,
  drive,
  pivot,
  radius,
  lamp: xviiihLamp,
  pivots: [g.front, g.trailing, g.leading],
};
export const xviiihAnchors = (phase: number, chassis: boolean, m: Bogies) =>
  tenderAnchors(profile, phase, chassis, m);
function frameSide(s: number) {
  const y = s * 0.59;
  return part('frame:' + s, [
    box(-3.24, y - 0.065, 0.73, 13.63, 0.13, 0.2, c.red),
    box(-3.24, y - 0.065, 1.12, 13.63, 0.13, 0.145, c.darkRed),
    ...g.drive.flatMap((x) => [
      box(x - 0.17, y - 0.072, 0.78, 0.34, 0.144, 0.61, c.red),
      box(x - 0.42, y - 0.08, 1.42, 0.84, 0.16, 0.098, c.darkRed),
      tube(p(x - 0.57, y, 1.32), p(x - 0.41, y, 1.53), 0.046, c.red),
      tube(p(x + 0.57, y, 1.32), p(x + 0.41, y, 1.53), 0.046, c.red),
    ]),
    ...[-3.19, -2.7].map((x) =>
      box(x, s * 1.388 - 0.03, 0.337, 0.049, 0.06, 1.27, c.red),
    ),
    ...[0.37, 0.78, 1.19, 1.56].map((z) =>
      box(-3.25, s * 1.425 - 0.121, z, 0.64, 0.242, 0.043, c.red),
    ),
    tube(p(9.97, y, 0.89), p(10.07, s * 0.73, 0.09), 0.057, c.red),
  ]);
}
function cylinder(s: number) {
  const y = s * 1.14;
  return part('cylinder:' + s, [
    tube(p(7.5, y, 0.98), p(8.5, y, 0.98), 0.411, black),
    box(7.5, y - 0.372, 0.98, 1, 0.744, 0.56, black),
    tube(p(7.5, y, 1.54), p(8.5, y, 1.54), 0.218, black),
    ...[7.448, 8.48].flatMap((x) => [
      tube(p(x, y, 0.98), p(x + 0.091, y, 0.98), 0.424, black),
      tube(p(x, y, 1.54), p(x + 0.096, y, 1.54), 0.185, black),
    ]),
    tube(p(8.57, y, 0.98), p(8.69, y, 0.98), 0.155, black),
    tube(p(8.69, y, 0.98), p(9.205, y, 0.98), 0.061, steel),
    box(5.96, y - 0.07, 1.12, 1.54, 0.14, 0.12, steel),
    box(5.59, y - 0.062, 1.24, 0.14, 0.124, 1.02, c.red),
    tube(p(5.66, y, 2.21), p(6.09, y, 1.18), 0.053, c.red),
    tube(p(5.66, y, 1.24), p(6.09, y, 1.18), 0.04, c.red),
  ]);
}
function engine(phase: number, m: Bogies) {
  return [
    ...ends(1, paint, g.half),
    ...runningFrame(g.leading, m, paint, 1.075),
    ...runningFrame(g.trailing, m, paint, 0),
    part('chassis', [
      box(-3.24, -0.81, 1.34, 3.43, 1.62, 0.175, c.red),
      box(9.78, -1.401, 1.27, 0.722, 2.802, 0.08, black),
      tube(p(7.46, 0, 1.45), p(8.75, 0, 1.62), 0.337, c.darkRed),
      box(7.51, -0.61, 1.56, 1.47, 1.22, 0.96, black),
      ...[0.49, 2.625, 4.675, 6.725].map((x) =>
        box(x - 0.08, -0.64, 1.245, 0.16, 1.28, 1.026, c.red),
      ),
    ]),
    part('ash-pan', ashPan()),
    ...sides.flatMap((s) => [
      firebox(s),
      frameSide(s),
      cylinder(s),
      motion(s, phase, saxonSteel, drive, g.cylinder.x),
    ]),
  ];
}
function tender(m: Bogies) {
  return [
    ...ends(-1, paint, g.half),
    part('tender-frame', [
      box(-10.43, -0.78, 1.04, 6.98, 1.56, 0.23, c.red),
      box(-3.5, -0.22, 1.04, 0.37, 0.44, 0.12, c.red),
    ]),
    ...sides.map(tenderRail),
    ...turn(
      [
        part(
          'truck:' + g.front,
          sides.flatMap((s) =>
            truck(g.front, s, tenderPaint, 0.8).map((shape) =>
              shape.color === black ? { ...shape, color: c.red } : shape,
            ),
          ),
        ),
      ],
      g.front,
      m,
    ),
  ];
}
export function xviiihGear(phase: number, m: Bogies, unit?: S36Unit) {
  return [
    ...(unit === 'tender' ? [] : engine(phase, m)),
    ...(unit === 'engine' ? [] : tender(m)),
    ...g.axles
      .filter((x) => !unit || x < g.joint === (unit === 'tender'))
      .flatMap((x) =>
        turn(
          wheels(x, phase, x < g.joint ? tenderPaint : paint, radius(x), drive),
          pivot(x),
          m,
        ),
      ),
  ];
}

function tenderRail(s: number) {
  const y = s * 1.14;
  return part('tender-rail:' + s, [
    box(-10.41, y - 0.065, 1.025, 7.01, 0.13, 0.243, c.red),
    box(-10.41, y - 0.1, 1.004, 7.01, 0.2, 0.043, c.darkRed),
    box(-10.41, y - 0.11, 1.22, 7.01, 0.22, 0.049, c.red),
    ...g.axles.slice(0, 2).flatMap((x) => fixedBearing(x, s)),
    box(-7.12, y - 0.055, 0.794, 0.44, 0.11, 0.22, c.darkRed),
    box(-10.34, y - 0.063, 0.78, 0.45, 0.126, 0.245, c.red),
    tube(p(-9.94, y, 0.79), p(-9.65, y, 1.03), 0.058, c.red),
  ]);
}
function fixedBearing(x: number, s: number) {
  const y = s * 1.01;
  return [
    box(x - 0.161, y - 0.126, 0.368, 0.322, 0.252, 0.293, c.darkRed),
    tube(p(x, y, 0.51), p(x, s * 1.19, 0.51), 0.112, c.red),
    ...sides.flatMap((k) => [
      box(x + k * 0.235 - 0.046, y - 0.084, 0.38, 0.092, 0.168, 0.67, c.red),
      tube(
        p(x + k * 0.235, y, 0.41),
        p(x + k * 0.54, y, 1.047),
        0.048,
        c.darkRed,
      ),
      tube(p(x, y, 0.728), p(x + k * 0.44, y, 0.824), 0.063, c.red),
      tube(p(x + k * 0.43, y, 0.818), p(x + k * 0.43, y, 1.05), 0.042, c.red),
    ]),
    box(x - 0.308, y - 0.072, 0.343, 0.616, 0.144, 0.07, c.red),
    box(x - 0.083, y - 0.097, 0.623, 0.166, 0.194, 0.217, c.darkRed),
  ];
}
function firebox(s: number) {
  const y = s * 0.71;
  const at = (x: number, z: number) =>
    p(x, s * (standingWidth(x, z) + 0.023), z);
  return part('firebox:' + s, [
    box(-0.59, at(-0.32, 0.46).y - 0.025, 0.33, 0.54, 0.05, 0.27, c.red),
    tube(at(-1.47, 1.58), at(-0.84, 1.588), 0.036, c.red),
    tube(at(-1.47, 1.58), at(-0.937, 0.732), 0.037, c.red),
    ...g.drive.map((x) =>
      box(x - 0.51, y - 0.07, 1.94, 1.02, 0.14, 0.27, c.darkRed),
    ),
    tube(p(2.62, s * 0.83, 2.025), p(2.62, s * 1.1, 2.025), 0.24, c.red),
  ]);
}

function panPanel(profile: [number, number][], color: number) {
  return sidePrism(profile, -1, 1, color).map((face) => ({
    ...face,
    points: face.points.map(({ x, y, z }) => p(x, y * standingWidth(x, z), z)),
  }));
}
function ashPan() {
  return [
    ...panPanel(ashBase, c.darkRed),
    ...panPanel(
      [
        [-1.16, 0.71],
        [-1.48, 1.588],
        [-0.84, 1.588],
        [0.423, 1.312],
        [0.28, 0.71],
      ],
      c.darkRed,
    ),
    ...panPanel(
      [
        [-1.12, 0.21],
        [-1.12, 0.24],
        [0.52, 0.24],
        [0.52, 0.21],
      ],
      c.red,
    ),
  ];
}

const ashBase: [number, number][] = [
  [-1.09, 0.24],
  [-0.9, 0.71],
  [0.28, 0.71],
  [0.49, 0.24],
];
