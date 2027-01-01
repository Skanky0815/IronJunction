import { S7 as g, S4 } from '../shared/s3-geometry';
import type { G3Motion } from './g3-motion';
import type { G3Variant } from './g3-model';
import { G3 as c, g3Part } from './g3-spec';
import { axles } from './g3-wheels';
import { sidePrism } from './g3-shapes';
import { smokeboxFittings } from './g3-smokebox';
import { point as p } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { cylinder, frameEnds, line } from './s3-frame';
import { lids } from './s3-body';
import { wheels } from './s3-motion';
import { erfurtTender } from './s4-tender';
import { atlanticCab, atlanticBoiler, atlanticTender } from './s7-body';
import { panelContour } from './prussian-panel';

const sides = [-1, 1];
export function s7Parts(variant: G3Variant, m: G3Motion, moving: boolean) {
  const bare = variant === 'chassis';
  const parts = wheels(m.rotation, moving, g);
  if (!moving) {
    parts.push(
      frame(),
      ...sides.map((s) => ({
        ...cylinder(s, true, true, false),
        origin: p(g.cylinder.x - 5.6),
      })),
      ...frameEnds('s7', g.front, g.rear),
      ...erfurtTender(bare, S4, atlanticTender, c.red),
    );
    if (!bare)
      parts.push(
        ...atlanticCab(),
        atlanticBoiler(),
        ...smokeboxFittings().map((part) => ({
          ...part,
          origin: p(0.25, 0, 0.58),
          shapes: part.shapes.map((shape) => ({ ...shape, color: c.black })),
        })),
        ...sides.map(fittings),
        pump(),
      );
  }
  if (!bare) parts.push(...lids(m.sand, m.water, 's7'));
  return parts;
}
function frame() {
  return g3Part('frame', [
    ...axles(g.drivers, g.radius),
    ...axles(g.leading, 0.5),
    ...axles([g.trailing], g.trailingRadius),
    box(-2.11, -0.145, 0.92, 0.35, 0.29, 0.12, c.black),
    box(-2.08, -0.63, 1.02, 1.76, 1.26, 0.19, c.red),
    box(4.58, -0.57, 0.56, 2.95, 1.14, 0.22, c.darkRed),
    box(5.67, -0.58, 0.78, 1.02, 1.16, 1.14, c.black),
    box(-0.4, -0.64, 1.13, g.front + 0.4, 1.28, 0.08, c.black),
    box(6.69, -0.87, 1.11, g.front - 6.69, 1.74, 0.13, c.black),
    ...sides.map((s) =>
      box(4.19, s * 0.81 - 0.17, 1.23, g.front - 4.19, 0.34, 0.05, c.black),
    ),
    box(6.69, -0.64, 1.235, g.front - 6.69, 1.28, 0.045, c.black),
    box(-0.59, -0.94, 0.46, 0.6, 1.88, 0.67, c.black),
    ...sides.flatMap(frameSide),
  ]);
}
function frameSide(s: number) {
  const y = s * 0.52;
  return [
    box(-2.06, y - 0.06, 0.84, 9.43, 0.12, 0.27, c.red),
    box(-0.74, y - 0.06, 1.11, 7.48, 0.12, 0.12, c.red),
    box(7.37, y - 0.06, 0.83, g.front - 7.37, 0.12, 0.27, c.red),
    box(7.72, s * 0.82 - 0.05, 0.12, 0.1, 0.1, 0.98, c.red),
    box(-1.85, y - 0.07, 0.54, 1.92, 0.14, 0.32, c.red),
    ...g.leading.map((x) =>
      box(x - 0.16, y - 0.075, 0.38, 0.32, 0.15, 0.22, c.red),
    ),
    ...g.drivers
      .slice(1)
      .flatMap((x) => [
        box(x + 1.01, s * 0.8 - 0.065, 0.8, 0.065, 0.13, 0.38, c.darkRed),
        tube(
          p(x + 0.94, s * 0.92, 0.4),
          p(x + 1.09, s * 0.92, 1.24),
          0.032,
          c.red,
        ),
      ]),
    tube(p(0.16, s * 0.92, 0.4), p(4.08, s * 0.92, 0.4), 0.024, c.darkRed),
    ...guard(s),
    ...board(s),
  ];
}
function guard(s: number) {
  const arc = (x: number, start: number) =>
    Array.from({ length: 7 }, (_, i): [number, number] => {
      const a = start - (i * Math.acos(0.29 / 1.09)) / 6;
      return [x + 1.09 * Math.cos(a), g.radius + 1.09 * Math.sin(a)];
    });
  const profile = [
    ...arc(g.drivers[0], Math.PI / 2 + Math.acos(0.29 / 1.09)),
    ...arc(g.drivers[1], Math.PI / 2),
  ];
  const trim = profile.map(([x, z]) => [
    x < 2 ? x + 0.085 : x - 0.085,
    z - 0.065,
  ]);
  return [...guardSkin(s, profile), ...guardTrim(s, trim)];
}
function board(s: number) {
  const y = s * 1.125;
  return [
    box(-2.08, y - 0.225, 1.13, 1.76, 0.45, 0.08, c.red),
    ...walkway(s),
    ...(s > 0 ? [tube(p(-0.9, y, 0.99), p(0.25, y, 0.99), 0.136, c.red)] : []),
    ...(s > 0 ? [-0.81, 0.19] : []).map((x) =>
      box(x, y - 0.04, 0.98, 0.055, 0.08, 0.23, c.darkRed),
    ),

    tube(p(6.69, s * 0.48, 2.14), p(7.86, s * 0.89, 1.28), 0.04, c.black),
    box(5.77, s * 1.26 - 0.15, 1.21, 0.84, 0.3, 0.62, c.green),
    ...panelContour(
      [
        [5.85, 1.29],
        [5.85, 1.7],
        [5.92, 1.76],
        [6.46, 1.76],
        [6.53, 1.7],
        [6.53, 1.29],
      ],
      s * 1.414,
      0.04,
    ),
    tube(p(6.19, s * 0.51, 2.05), p(6.19, s * 1.24, 1.71), 0.145, c.black),
  ];
}
function pump() {
  const at = (z: number) => p(5.43, 1.02, z);
  return g3Part('pump', [
    box(5.26, 0.67, 1.28, 0.34, 0.54, 0.06, c.black),
    tube(at(1.33), at(2.82), 0.098, c.black),
    ...[1.46, 1.89, 2.39].flatMap((z) => [
      tube(at(z), at(z + 0.31), 0.145, c.black),
      tube(at(z), at(z + 0.034), 0.162, c.black),
    ]),
    tube(at(2.54), p(5.43, 0.67, 2.54), 0.038, c.black),
  ]);
}
function fittings(s: number) {
  const y = s * 0.844;
  return g3Part('pipes:' + s, [
    ...handrail(s, y),
    ...line(
      [
        [-0.31, 2.99],
        [0.82, 2.99],
        [0.91, 2.95],
        [0.95, 2.86],
        [0.95, 2.36],
        [1.01, 2.26],
        [1.11, 2.23],
        [4.02, 2.23],
        [4.21, 2.21],
        [4.26, 2.42],
      ],
      y,
      c.greenLight,
      0.034,
    ),
    tube(p(4.26, y, 2.42), p(4.26, s * 0.58, 2.42), 0.062, c.green),
    box(5.72, s * 0.68 - 0.08, 2.8, 0.48, 0.16, 0.26, c.black),
    ...fireboxPipe(s),
    ...sandPipe(s, y),
  ]);
}

function walkway(s: number) {
  const path = [
    [-0.32, 1.21],
    [0.22, 1.21],
    [0.4, 1.41],
    [0.58, 1.52],
    [0.79, 1.56],
    [3.36, 1.56],
    [3.57, 1.52],
    [3.78, 1.41],
    [3.98, 1.28],
    [g.front, 1.28],
  ];
  return path.slice(1).flatMap(([x, z], i) => {
    const [a, b] = path[i];
    const strip = (u: number, v: number, color: number) =>
      sidePrism(
        [
          [a, b - u],
          [x, z - u],
          [x, z - v],
          [a, b - v],
        ],
        s > 0 ? 0.98 : -1.35,
        s > 0 ? 1.35 : -0.98,
        color,
      );
    return [...strip(0, 0.018, c.black), ...strip(0.018, 0.08, c.red)];
  });
}
function guardTrim(s: number, trim: number[][]) {
  return [
    ...panelContour(
      [
        ...trim.slice(1, -1),
        [3.91, 1.44],
        [3.7, 1.53],
        [3.42, 1.65],
        [3.14, 1.69],
        [1.04, 1.69],
        [0.76, 1.63],
        [0.49, 1.38],
        [0.17, 1.38],
      ],
      s * 1.025,
      0.047,
    ),
  ];
}

function sandPipe(s: number, y: number) {
  return [
    tube(p(4.92, s * 0.31, 3.37), p(4.92, y, 3.02), 0.025, c.black),
    ...line(
      [
        [4.92, 3.02],
        [4.86, 2.68],
        [4.86, 2.28],
        [4.71, 1.85],
      ],
      y,
      c.black,
      0.025,
    ),
    tube(p(4.71, y, 1.85), p(4.51, y, 1.28), 0.025, c.green),
    ...line(
      [
        [4.51, 1.28],
        [4.32, 0.9],
        [4.27, 0.54],
        [4.13, 0.16],
      ],
      y,
      c.red,
      0.025,
    ),
  ];
}

function guardSkin(s: number, profile: [number, number][]) {
  const lip = [
    1.21, 1.21, 1.21, 1.29, 1.42, 1.49, 1.49, 1.49, 1.49, 1.42, 1.33, 1.28,
    1.28, 1.28,
  ];
  return profile.slice(1).flatMap(([x, z], i) => {
    const [a, b] = profile[i];
    return sidePrism(
      [
        [a, b],
        [x, z],
        [x, lip[i + 1]],
        [a, lip[i]],
      ],
      s > 0 ? 0.72 : -1.02,
      s > 0 ? 1.02 : -0.72,
      c.green,
    );
  });
}

function fireboxPipe(s: number) {
  const y = s * 1.057;
  return [
    tube(p(-0.32, s * 0.88, 1.54), p(-0.07, y, 1.54), 0.022, c.greenLight),
    ...line(
      [
        [-0.07, 1.54],
        [0.17, 1.58],
        [0.57, 1.73],
        [0.69, 1.83],
        [0.85, 2.11],
        [0.98, 2.15],
        [3.86, 2.15],
      ],
      y,
      c.greenLight,
      0.022,
    ),
    tube(p(3.86, y, 2.15), p(4.02, s * 0.844, 2.23), 0.022, c.greenLight),
    ...[1.16, 2.82].map((x) =>
      box(x, y - 0.06, 2.05, 0.045, 0.12, 0.13, c.green),
    ),
    tube(p(0.82, s * 0.53, 2.99), p(0.82, s * 0.844, 2.99), 0.02, c.black),
  ];
}

function handrail(s: number, y: number) {
  return [
    tube(p(-0.31, y, 2.61), p(4.71, y, 2.61), 0.019, c.greenLight),
    tube(p(4.71, y, 2.61), p(6.72, y, 2.61), 0.019, c.black),
    ...[0.31, 1.51, 2.83, 4.24, 5.67, 6.65].map((x) =>
      tube(p(x, s * 0.59, 2.61), p(x, y, 2.61), 0.017, c.black),
    ),
  ];
}
