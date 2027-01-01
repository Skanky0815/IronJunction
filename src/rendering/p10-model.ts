import { P10 as g } from '../shared/s3-geometry';
import type { G3Motion } from './g3-motion';
import type { G3Variant } from './g3-model';
import { G3 as c, g3Part } from './g3-spec';
import { axles } from './g3-wheels';
import { sidePrism, uprightRevolve } from './g3-shapes';
import { point as p } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { frameEnds, line } from './s3-frame';
import { lids } from './s3-body';
import { wheels } from './s3-motion';
import { erfurtTender } from './s4-tender';
import {
  mountainCab,
  equipment,
  cylinderCover,
  mountainCylinder,
  crossTank,
} from './p10-details';
import { drillingDoor } from './s102-door';
import { s3Pump } from './s3-domes';

const sides = [-1, 1];
export function p10Parts(variant: G3Variant, m: G3Motion, moving: boolean) {
  const bare = variant === 'chassis';
  const parts = wheels(m.rotation, moving, g);
  if (!moving) {
    parts.push(
      frame(),
      ...sides.map(mountainCylinder),
      ...frameEnds('p10', g.front, g.rear),
      ...erfurtTender(bare, g),
    );
    if (!bare)
      parts.push(
        ...mountainCab(),
        boiler(),
        drillingDoor(g),
        {
          ...s3Pump(),
          origin: p(g.sand.x - 5.7, 0.12, g.runningBoardZ - 1.86),
        },
        ...sides.map(fittings),
      );
  }
  if (!bare) parts.push(...lids(m.sand, m.water, 'p10'));
  return parts;
}
function frame() {
  return g3Part('frame', [
    ...axles(g.drivers, g.radius),
    ...crossTank(),
    ...axles(g.leading, 0.5),
    ...axles([g.trailing], g.trailingRadius),
    box(-2.08, -1.34, 1.105 + g.cabLift, 1.78, 2.68, 0.105, c.red),
    box(-2.14, -0.15, 0.92, 0.51, 0.3, 0.14, c.black),
    box(8.66, -0.58, 1.56, 1.31, 1.16, g.runningBoardZ - 1.56, c.black),
    box(9.97, -1.34, 1.105, g.front - 9.97, 2.68, 0.08, c.black),
    ...smokeboxSaddle(),
    ...sides.flatMap(frameSide),
    ...sides.flatMap(pilotGuard),
  ]);
}
const saddleTop = g.runningBoardZ - 0.029;
const archTop = saddleTop - 0.145;
function smokeboxSaddle() {
  return [
    ...sidePrism(
      [
        [10.45, saddleTop],
        [10.51, saddleTop],
        [10.99, 1.185],
        [10.93, 1.185],
      ],
      -0.62,
      0.62,
      c.red,
    ),
    box(9.97, -0.62, archTop, 0.48, 1.24, 0.145, c.red),
    ...sides.flatMap(saddleCheek),
    ...saddleHatch(),
  ];
}
function saddleHatch() {
  const face = (z: number) =>
    10.51 + (saddleTop - z) * (0.48 / (saddleTop - 1.185));
  const low = saddleTop - 0.55,
    high = saddleTop - 0.085,
    step = saddleTop - 0.32;
  return [
    ...sidePrism(
      [
        [face(low), low],
        [face(high), high],
        [face(high) + 0.028, high],
        [face(low) + 0.028, low],
      ],
      -0.54,
      0.54,
      c.red,
    ),
    ...[low + 0.034, high - 0.034].map((z) =>
      tube(
        p(face(z) + 0.03, -0.17, z),
        p(face(z) + 0.03, 0.17, z),
        0.021,
        c.darkRed,
      ),
    ),
    ...sides.flatMap((s) => saddleStep(face(step), s * 0.25, step)),
  ];
}
function saddleStep(x: number, y: number, z: number) {
  return [
    box(x, y - 0.195, z, 0.205, 0.39, 0.035, c.red),
    ...sidePrism(
      [
        [x + 0.07, z - 0.11],
        [x + 0.02, z],
        [x + 0.18, z],
      ],
      y - 0.018,
      y + 0.018,
      c.darkRed,
    ),
  ];
}
function saddleCheek(s: number) {
  const y = s * 0.59;
  const cheek = (profile: [number, number][]) =>
    sidePrism(profile, y - 0.03, y + 0.03, c.red);
  return [
    box(9.97, y - 0.03, 1.185, 0.074, 0.06, archTop - 1.185, c.red),
    box(10.044, y - 0.03, 1.185, 0.416, 0.06, 0.065, c.red),
    ...cheek([
      [10.46, 1.185],
      [10.46, archTop],
      [10.527, archTop],
      [10.93, 1.185],
    ]),
    ...saddleArch(y),
  ];
}
function saddleArch(y: number) {
  const edge = [
    [10.044, archTop - 0.235],
    [10.076, archTop - 0.13],
    [10.15, archTop - 0.068],
    [10.21, archTop - 0.053],
    [10.294, archTop - 0.053],
    [10.354, archTop - 0.068],
    [10.428, archTop - 0.13],
    [10.46, archTop - 0.235],
  ];
  return edge.slice(1).flatMap(([x, z], i) => {
    const [u, h] = edge[i];
    return sidePrism(
      [
        [u, h],
        [u, archTop],
        [x, archTop],
        [x, z],
      ],
      y - 0.03,
      y + 0.03,
      c.red,
    );
  });
}
function pilotGuard(s: number) {
  const x = g.leading[0],
    y = s * 0.77;
  return [
    box(x - 0.44, y - 0.13, 1.012, 0.88, 0.26, 0.062, c.red),
    tube(p(x - 0.44, y, 1.035), p(x - 0.57, y, 0.74), 0.032, c.red),
    tube(p(x + 0.44, y, 1.035), p(x + 0.57, y, 0.74), 0.032, c.red),
    box(x - 0.2, s * 0.59 - 0.09, 0.99, 0.4, 0.18, 0.12, c.red),
  ];
}
function frameSide(s: number) {
  const y = s * 0.55,
    bottom = g.runningBoardZ - 0.075;
  return [
    ...equipment(s),
    box(-2.07, y - 0.06, 1.11, 12.04, 0.12, 0.33, c.red),
    box(9.97, y - 0.06, 1.01, g.front - 9.97, 0.12, 0.09, c.red),
    box(0.13, y - 0.06, 0.62, 9.73, 0.12, 0.49, c.red),
    box(g.front - 0.24, s * 0.77 - 0.04, 0.12, 0.08, 0.08, 1.01, c.red),
    ...[g.trailing, ...g.leading].flatMap((x) => [
      box(x - 0.22, y - 0.08, 0.41, 0.44, 0.16, 0.77, c.darkRed),
      tube(p(x, y, 0.54), p(x - Math.sign(x) * 1.3, y, 1.17), 0.078, c.red),
    ]),
    ...g.drivers.flatMap((x) => [
      box(x - 0.21, y - 0.105, 0.71, 0.42, 0.21, 0.37, c.darkRed),
      box(x - 0.64, y - 0.09, 1.45, 1.28, 0.18, 0.11, c.red),
      tube(p(x, y, 1.42), p(x, s * 1.14, bottom + 0.02), 0.055, c.red),
      box(x - 0.962, s * 0.76 - 0.065, 0.6, 0.08, 0.13, 0.38, c.red),
      box(x - 0.995, s * 0.65 - 0.14, 0.94, 0.065, 0.28, 0.065, c.red),
    ]),
    tube(p(0.21, s * 0.76, 0.62), p(6.52, s * 0.76, 0.62), 0.03, c.red),
    box(-0.33, s * 0.875 - 0.49, bottom, 9.88, 0.98, 0.075, c.black),
    box(-0.33, s * 1.372 - 0.01, bottom, 9.88, 0.02, 0.058, c.red),
  ];
}
function boiler() {
  const at = (x: number) => p(x, 0, g.boilerZ);
  const shoulder = 2 * g.radius + 0.06;
  return g3Part('boiler', [
    tube(at(-0.34), at(7.59), g.boilerRadius, c.green),
    tube(at(7.59), at(g.doorX + 0.02), 0.965, c.black),
    ...[1.85, 3.16, 4.69, 6.13, 7.54].flatMap((x) => [
      tube(at(x), at(x + 0.046), g.boilerRadius + 0.014, c.black),
      tube(at(x + 0.015), at(x + 0.031), g.boilerRadius + 0.019, c.lining),
    ]),
    box(-0.35, -0.9, shoulder, 2.2, 1.8, g.boilerZ + 0.69 - shoulder, c.green),
    box(-0.35, -0.65, 1.34, 2.2, 1.3, shoulder - 1.34, c.green),
    ...domes(),
  ]);
}
function domes() {
  return [
    ...stack(),
    ...[4.01, 6.83].flatMap((x) =>
      uprightRevolve(
        x,
        0,
        [
          [g.boilerZ + 0.74, 0.525],
          [g.boilerZ + 1.02, 0.51],
          [g.boilerZ + 1.13, 0.427],
          [g.boilerZ + 1.17, 0.21],
          [g.boilerZ + 1.18, 0],
        ],
        c.green,
      ),
    ),
    box(g.sand.x - 0.485, -0.4, g.sand.z - 0.39, 0.97, 0.8, 0.345, c.green),
    ...sides.map((s) =>
      tube(
        p(0.53, s * 0.13, g.valve.z - 0.29),
        p(0.53, s * 0.13, g.valve.z),
        0.077,
        c.black,
      ),
    ),
  ];
}
function fittings(s: number) {
  return g3Part('fittings:' + s, [
    ...handrail(s),
    ...cylinderCover(s),
    tube(
      p(g.cylinder.x, s * 0.68, g.boilerZ - 0.32),
      p(g.cylinder.x, s * 1.155, 1.87),
      0.154,
      c.black,
    ),
    ...[2.46, 4.45, 6.45, 8.36].flatMap((x) => sandPipe(s, x)),
  ]);
}
function handrail(s: number) {
  return line(
    [
      [-0.14, g.boilerZ + 0.47],
      [10.12, g.boilerZ + 0.47],
      [10.12, g.boilerZ - 0.61],
    ],
    s * 1.02,
    c.greenLight,
    0.025,
  );
}
function sandPipe(s: number, x: number) {
  const at = (i: number) => {
    if (i === 0)
      return p(g.sand.x + (x - g.sand.x) * 0.085, s * 0.395, g.sand.z - 0.215);
    const a = 0.37 + Math.min(i, 5) * 0.24;
    const t = i / 7;
    return p(
      g.sand.x + (x - g.sand.x) * t,
      s * 0.99 * Math.sin(a),
      i === 7
        ? g.runningBoardZ
        : g.boilerZ + 0.99 * Math.cos(a) - 0.25 * Math.max(0, i - 5),
    );
  };
  return [
    ...Array.from({ length: 7 }, (_, i) =>
      tube(at(i), at(i + 1), 0.023, c.greenLight),
    ),
    tube(at(7), p(x, s * 0.74, 0.32), 0.024, c.red),
    tube(
      p(x, s * 0.74, 0.32),
      p(x + (x < 4 || x > 8 ? -0.25 : 0.23), s * 0.76, 0.11),
      0.024,
      c.red,
    ),
  ];
}

function stack() {
  return uprightRevolve(
    g.chimney.x,
    0,
    [
      [g.chimney.z - 0.41, 0.42],
      [g.chimney.z - 0.245, 0.29],
      [g.chimney.z - 0.045, 0.29],
      [g.chimney.z, 0.32],
    ],
    c.black,
  );
}
