import {
  firebox,
  roofVent,
  pilotFrame,
  passengerSixTender,
} from './p6-details';
import { P6 as g } from '../shared/s3-geometry';
import type { G3Motion } from './g3-motion';
import type { G3Variant } from './g3-model';
import { G3 as c, g3Part } from './g3-spec';
import { axles } from './g3-wheels';
import { sidePrism, uprightRevolve } from './g3-shapes';
import { smokeboxFittings } from './g3-smokebox';
import { squareHandleLamp } from './loco-lamp-shapes';
import { point as p, type Box, type Surface } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { frameEnds, line } from './s3-frame';
import { cab, lids } from './s3-body';
import { wheels } from './s3-motion';
import { erfurtTender } from './s4-tender';
import { pump } from './s4-smokebox';
import { ruhrBand } from './p1-lining';

const sides = [-1, 1];
export function p6Parts(variant: G3Variant, m: G3Motion, moving: boolean) {
  const bare = variant === 'chassis';
  const parts = wheels(m.rotation, moving, g);
  if (!moving) {
    parts.push(
      frame(),
      ...sides.map(cylinder),
      ...frameEnds('p6', g.front, g.rear),
      ...erfurtTender(bare, undefined, passengerSixTender),
    );
    if (!bare) parts.push(...body());
  }
  if (!bare) parts.push(...lids(m.sand, m.water, 'p6'));
  return parts;
}
function frame() {
  return g3Part('frame', [
    ...axles(g.drivers, g.radius),
    ...axles(g.leading, 0.5),
    box(-2.11, -0.145, 0.92, 0.35, 0.29, 0.12, c.black),
    box(-2.08, -0.64, 1.02, 1.24, 1.28, 0.19, c.red),
    box(-0.86, -0.51, 0.64, 1.87, 1.02, 0.91, c.darkRed),
    box(4.63, -0.58, 0.74, 0.72, 1.16, 1.14, c.red),
    box(5.03, -0.57, 1.54, 1.7, 1.14, 0.46, c.black),
    box(6.7, -1.35, 1.1, g.front - 6.7, 2.7, 0.09, c.black),
    box(6.745, -0.66, 1.19, 0.065, 1.32, 0.64, c.black),
    ...sides.flatMap(frameSide),
  ]);
}
function frameSide(s: number) {
  const y = s * 0.53;
  return [
    box(-2.04, y - 0.055, 0.72, 7.4, 0.11, 0.44, c.red),
    box(-0.95, y - 0.055, 1.16, 6.31, 0.11, 0.38, c.red),
    box(6.7, y - 0.055, 0.71, g.front - 6.7, 0.11, 0.39, c.red),
    ...pilotFrame(s),
    tube(p(5.17, y, 0.76), p(6.06, y, 0.5), 0.09, c.darkRed),
    tube(p(-1.85, s * 0.97, 0.94), p(-1.35, s * 0.97, 0.94), 0.185, c.red),
    tube(p(-1.23, s * 0.62, 0.39), p(4.35, s * 0.62, 0.34), 0.025, c.red),
    ...[0.56, 2.56].flatMap((x) => spring(s, x)),
    ...g.drivers.flatMap((x) => suspension(s, x)),
    ...g.drivers.slice(0, 2).flatMap((x) => splashers(s, x)),
    ...board(s),
  ];
}
function spring(s: number, x: number) {
  const y = s * 0.653;
  return [
    ...[0.29, 0.34, 0.39].map((z, i) =>
      box(
        x - 0.28 + 0.045 * i,
        y - 0.05,
        z,
        0.56 - 0.09 * i,
        0.1,
        0.047,
        c.red,
      ),
    ),
    box(x - 0.06, y - 0.06, 0.28, 0.12, 0.12, 0.49, c.darkRed),
    ...[-0.21, 0.21].map((d) =>
      tube(p(x + d, y, 0.34), p(x + d, y, 0.85), 0.025, c.red),
    ),
  ];
}
function suspension(s: number, x: number) {
  const y = s * 0.78;
  return [
    box(x + 0.81, y - 0.065, 0.6, 0.078, 0.13, 0.37, c.red),
    tube(p(x + 0.84, y, 0.34), p(x + 0.91, y, 1.47), 0.033, c.red),
    tube(p(x + 0.84, y, 0.34), p(x + 0.84, s * 0.62, 0.34), 0.033, c.red),
  ];
}
function splashers(s: number, x: number) {
  const edge = Array.from({ length: 11 }, (_, i): [number, number] => {
    const a = (i - 5) * 0.11;
    return [x + 0.9 * Math.sin(a), 0.8 + 0.9 * Math.cos(a)];
  });
  return [
    ...sidePrism(edge, s > 0 ? 0.66 : -0.93, s > 0 ? 0.93 : -0.66, c.green),
    ...line(edge, s * 0.935, c.black, 0.021),
    ...line(edge, s * 0.953, c.lining, 0.008),
  ];
}
const boardEdge = [
  [-2.08, 1.21],
  [-1.42, 1.21],
  [-1.31, 1.24],
  [-1.03, 1.55],
  [-0.91, 1.59],
  [2.22, 1.59],
  [2.32, 1.61],
  [2.39, 1.68],
  [2.4, 1.84],
  [6.76, 1.84],
  [6.81, 1.8],
  [6.81, 1.32],
  [6.84, 1.24],
  [6.91, 1.19],
];
function apron(s: number, x: number, z: number, b: number) {
  return box(
    x - 0.065,
    s > 0 ? 0 : -1.35,
    z - 0.05,
    0.065,
    1.35,
    b - z + 0.05,
    c.black,
  );
}
function board(s: number) {
  return boardEdge.slice(1).flatMap<Box | Surface>(([x, z], i) => {
    const [a, b] = boardEdge[i];
    const strip = (top: number, bottom: number, color: number) =>
      sidePrism(
        [
          [a, b + top],
          [x, z + top],
          [x, z + bottom],
          [a, b + bottom],
        ],
        s > 0 ? 0.66 : -1.35,
        s > 0 ? 1.35 : -0.66,
        color,
      );
    if (a === x) return [apron(s, x, z, b)];
    return [
      ...strip(-0.018, -0.085, a >= 6.76 ? c.black : c.red),
      ...strip(0, -0.018, c.black),
    ];
  });
}
function cylinder(s: number) {
  const x = g.cylinder.x,
    y = s * 1.155;
  const at = (d: number) => p(d, y, 0.8);
  return g3Part('cylinder:' + s, [
    tube(at(x - 0.45), at(x + 0.45), 0.388, c.green),
    ...[x - 0.46, x + 0.414].flatMap((d) => ruhrBand(at, d, 0.402)),
    tube(at(x + 0.46), at(x + 0.53), 0.31, c.black),
    tube(at(x + 0.53), at(x + 1.12), 0.054, c.gearSteel),
    box(x - 0.45, y - 0.384, 0.8, 0.9, 0.768, 0.92, c.green),
    ...[x - 0.46, x + 0.414].map((d) =>
      box(d, y - 0.398, 0.8, 0.046, 0.796, 0.93, c.black),
    ),
    box(x - 0.45, y - 0.388, 1.46, 0.9, 0.776, 0.028, c.greenLight),
    tube(p(x - 0.5, y, 1.42), p(x + 0.5, y, 1.42), 0.173, c.green),
    ...[x - 0.51, x + 0.456].map((d) =>
      tube(p(d, y, 1.42), p(d + 0.055, y, 1.42), 0.181, c.black),
    ),
    ...[0.672, 0.914].map((z) =>
      box(x - 1.74, y - 0.05, z, 1.31, 0.1, 0.036, c.gearSteel),
    ),
    box(x - 1.74, y - 0.045, 0.67, 0.06, 0.09, 1.12, c.red),
    tube(p(x, y, 1.53), p(x, s * 0.55, 2.24), 0.135, c.black),
    ...[x - 0.35, x + 0.35].map((d) =>
      tube(p(d, y, 0.45), p(d, y, 0.36), 0.032, c.brass),
    ),
  ]);
}
function body() {
  return [
    ...cab(false),
    boiler(),
    ...sides.map(fittings),
    { ...pump(), origin: p(-3.79, 0, 0) },
    ...smokeboxFittings().map((part) => ({
      ...part,
      origin: p(0.292, 0, 0.64),
    })),
    roofVent(),
    g3Part('top-lamp', squareHandleLamp(6.81, 0, 3.54, 0.18)),
  ];
}
function boiler() {
  const at = (x: number) => p(x, 0, 2.52);
  return g3Part('boiler', [
    tube(at(-0.34), at(5.46), 0.705, c.green),
    tube(at(5.46), at(6.81), 0.812, c.black),
    box(-0.32, -0.635, 1.38, 1.79, 1.27, 1.15, c.green),
    ...[1.47, 2.32, 3.61, 4.76, 5.416].flatMap((x) => ruhrBand(at, x, 0.718)),
    tube(at(5.46), at(5.51), 0.829, c.black),
    tube(at(6.762), at(6.811), 0.832, c.black),
    ...stack(),
    ...domes(),
    ...valves(),
  ]);
}
function stack() {
  return uprightRevolve(
    g.chimney.x,
    0,
    [
      [3.25, 0.33],
      [3.35, 0.232],
      [3.44, 0.202],
      [4.12, 0.212],
      [4.14, 0.242],
      [4.26, 0.242],
      [4.28, 0.204],
      [4.16, 0.172],
    ],
    c.black,
  );
}
function domes() {
  return [
    ...uprightRevolve(
      2.98,
      0,
      [
        [3.05, 0.46],
        [3.23, 0.39],
        [3.7, 0.39],
        [3.8, 0.35],
        [3.87, 0.25],
        [3.89, 0],
      ],
      c.green,
    ),
    tube(p(2.98, 0, 3.88), p(2.98, 0, 3.96), 0.045, c.brass),
    box(4, -0.32, 3.11, 0.62, 0.64, 0.315, c.green),
  ];
}
function frontValve() {
  return uprightRevolve(
    5.04,
    0,
    [
      [3.19, 0.087],
      [3.42, 0.08],
      [3.44, 0.177],
      [3.59, 0.1],
      [3.61, 0],
    ],
    c.black,
  );
}

function valves() {
  return [
    ...uprightRevolve(
      0.44,
      0,
      [
        [3.16, 0.196],
        [3.4, 0.182],
        [3.43, 0.19],
      ],
      c.green,
    ),
    ...sides.map((s) =>
      tube(
        p(0.44, s * 0.12, 3.42),
        p(0.44, s * 0.12, g.valve.z),
        0.045,
        c.brass,
      ),
    ),
    ...frontValve(),
  ];
}
function handrail(s: number) {
  const y = s * 0.808;
  return [
    tube(p(-0.32, y, 3.08), p(6.77, y, 3.08), 0.02, c.greenLight),
    ...[0.58, 1.48, 2.3, 3.65, 4.76, 5.68, 6.68].map((x) =>
      tube(p(x, s * 0.38, 3.08), p(x, y, 3.08), 0.018, c.black),
    ),
  ];
}
function fittings(s: number) {
  return g3Part('pipes:' + s, [
    ...handrail(s),
    ...feed(s),
    ...firebox(s),
    ...sandPipes(s),
    box(6.2, s * 0.806 - 0.025, 2.48, 0.5, 0.05, 0.28, c.black),
    ...[5.69, 6.51].map((x) =>
      box(x - 0.16, s * 0.51 - 0.156, 1.83, 0.32, 0.312, 0.35, c.black),
    ),
    ...exhaust(s),
  ]);
}

function feed(s: number) {
  const y = s * 0.808;
  return [
    tube(p(4.64, y, 2.14), p(4.64, s * 0.56, 2.14), 0.058, c.green),
    ...line(
      [
        [-0.32, 2.31],
        [1.08, 2.31],
        [1.42, 2.04],
        [4.49, 2.04],
        [4.64, 2.14],
      ],
      y,
      c.green,
      0.038,
    ),
  ];
}

function sandPipes(s: number) {
  return [
    ...line(
      [
        [4.29, 3.19],
        [4.28, 2.36],
        [3.75, 2.04],
        [3.04, 1.84],
      ],
      s * 0.789,
      c.green,
      0.024,
    ),
    ...line(
      [
        [3.04, 1.84],
        [2.89, 1.34],
        [2.57, 0.82],
        [2.51, 0.14],
      ],
      s * 0.789,
      c.red,
      0.024,
    ),
    tube(p(4.29, s * 0.32, 3.29), p(4.29, s * 0.789, 3.19), 0.024, c.green),
  ];
}

function exhaust(s: number) {
  return [
    ...line(
      [
        [5.36, 1.33],
        [6.35, 1.33],
        [6.46, 1.39],
        [6.51, 1.53],
        [6.51, 1.81],
      ],
      s * 1.06,
      c.red,
      0.076,
    ),
  ];
}
