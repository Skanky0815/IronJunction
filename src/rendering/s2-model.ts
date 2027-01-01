import { S2 as g } from '../shared/s3-geometry';
import type { G3Motion } from './g3-motion';
import type { G3Variant } from './g3-model';
import { G3 as c, g3Part } from './g3-spec';
import { axles } from './g3-wheels';
import { sidePrism, uprightRevolve } from './g3-shapes';
import { smokeboxFittings } from './g3-smokebox';
import { point as p } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { cylinder, frameEnds, line } from './s3-frame';
import { cab, lids } from './s3-body';
import { wheels } from './s3-motion';
import { tender } from './s3-tender';
import { ruhrBand } from './p1-lining';

const sides = [-1, 1];
export function s2Parts(variant: G3Variant, m: G3Motion, moving: boolean) {
  const bare = variant === 'chassis';
  const parts = wheels(m.rotation, moving, g);
  if (!moving) {
    parts.push(
      frame(),
      ...sides.map((s) => ({
        ...cylinder(s, true, false, false),
        origin: p(g.cylinder.x - 5.6, 0, g.radius - 0.99),
      })),
      ...frameEnds('s2', g.front, g.rear),
      ...tender(bare),
    );
    if (!bare) parts.push(...body());
  }
  if (!bare) parts.push(...lids(m.sand, m.water, 's2'));
  return parts;
}
function frame() {
  return g3Part('frame', [
    ...axles(g.drivers, g.radius),
    ...axles(g.leading, g.leadingRadius),
    box(-2.11, -0.145, 0.92, 0.35, 0.29, 0.12, c.black),
    box(-2.08, -0.63, 1.02, 1.28, 1.26, 0.19, c.red),
    box(3.21, -0.57, 0.58, 2.78, 1.14, 0.21, c.darkRed),
    box(4.21, -0.58, 0.78, 0.72, 1.16, 0.83, c.red),
    box(5.11, -0.61, 1.08, 1.09, 1.22, 0.81, c.black),
    box(6.14, -1.35, 1.1, g.front - 6.14, 2.7, 0.09, c.black),
    ...sides.flatMap(frameSide),
  ]);
}
function frameSide(s: number) {
  const y = s * 0.53;
  return [
    box(-2.04, y - 0.055, 0.88, 8.17, 0.11, 0.26, c.red),
    box(-1.04, y - 0.055, 1.14, 6.81, 0.11, 0.36, c.red),
    box(6.13, y - 0.055, 0.83, g.front - 6.13, 0.11, 0.27, c.red),
    box(6.53, s * 0.82 - 0.05, 0.12, 0.1, 0.1, 0.98, c.red),
    ...g.leading.map((x) =>
      box(x - 0.16, y - 0.075, 0.38, 0.32, 0.15, 0.22, c.red),
    ),
    ...g.drivers.flatMap((x) => brakes(s, x)),
    ...g.drivers.flatMap((x) => cover(s, x, g.radius, 0.93)),
    ...cover(s, g.leading[1], g.leadingRadius, 0.91, true),
    ...board(s),
    tube(p(-0.53, s * 1.04, 1.37), p(0.15, s * 1.04, 1.37), 0.147, c.red),
    ...[-0.44, 0.05].map((x) =>
      box(x, s * 1.04 - 0.044, 1.36, 0.055, 0.088, 0.18, c.darkRed),
    ),
  ];
}
function brakes(s: number, x: number) {
  const y = s * 0.8;
  return [
    box(x + 1, y - 0.064, 0.79, 0.07, 0.128, 0.39, c.red),
    tube(p(x + 0.95, y, 0.42), p(x + 1.12, y, 1.5), 0.034, c.red),
    box(x - 0.17, s * 0.54 - 0.06, 0.82, 0.34, 0.12, 0.32, c.darkRed),
  ];
}
function cover(s: number, x: number, r: number, width: number, pilot = false) {
  const radius = r + 0.11;
  const end = pilot ? 0.98 : Math.acos((g.runningBoardZ - r) / radius);
  const rear = x === g.drivers[0];
  const start = rear ? Math.asin((-0.34 - x) / radius) : -end;
  const segments = rear ? 5 : 14;
  const arc = Array.from({ length: segments + 1 }, (_, i): [number, number] => {
    const a = start + ((end - start) * i) / segments;
    return [x + radius * Math.sin(a), r + radius * Math.cos(a)];
  });
  const profile: [number, number][] = rear
    ? [[-0.34, g.runningBoardZ], ...arc]
    : arc;
  const color = pilot ? c.red : c.green;
  return [
    ...sidePrism(profile, s > 0 ? 0.66 : -width, s > 0 ? width : -0.66, color),
    ...line(arc, s * (width + 0.005), pilot ? c.darkRed : c.black, 0.023),
    ...line(arc, s * (width + 0.025), pilot ? c.red : c.lining, 0.008),
  ];
}
const edge = [
  [-2.08, 1.21],
  [-1.45, 1.21],
  [-1.33, 1.25],
  [-1.05, 1.56],
  [-0.92, 1.61],
  [5.41, 1.61],
  [5.57, 1.57],
  [5.72, 1.46],
  [5.91, 1.25],
  [6.06, 1.19],
  [6.14, 1.19],
];
function board(s: number) {
  return edge.slice(1).flatMap(([x, z], i) => {
    const [a, b] = edge[i];
    const strip = (h: number, l: number, color: number) =>
      sidePrism(
        [
          [a, b + h],
          [x, z + h],
          [x, z + l],
          [a, b + l],
        ],
        s > 0 ? 0.9 : -1.35,
        s > 0 ? 1.35 : -0.9,
        color,
      );
    return [...strip(0, -0.019, c.black), ...strip(-0.019, -0.084, c.red)];
  });
}
function body() {
  return [
    ...cab(false, false, false, false, true),
    boiler(),
    ...sides.map(fittings),
    ...smokeboxFittings().map((part) => ({
      ...part,
      origin: p(-0.31, 0, 0.42),
    })),
    pump(),
  ];
}
function boiler() {
  const at = (x: number) => p(x, 0, 2.3);
  return g3Part('boiler', [
    tube(at(-0.34), at(5.11), 0.638, c.green),
    box(-0.32, -0.607, 1.34, 1.59, 1.214, 0.96, c.green),
    tube(at(5.11), at(6.21), 0.665, c.black),
    ...[0.68, 1.62, 2.48, 3.8, 5.06].flatMap((x) => ruhrBand(at, x, 0.651)),
    ...[5.11, 6.16].map((x) => tube(at(x), at(x + 0.05), 0.681, c.black)),
    ...stack(),
    ...uprightRevolve(
      3.32,
      0,
      [
        [2.78, 0.44],
        [2.96, 0.386],
        [3.73, 0.386],
        [3.83, 0.354],
        [3.89, 0.23],
        [3.91, 0],
      ],
      c.green,
    ),
    tube(p(3.32, 0, 3.9), p(3.32, 0, 3.99), 0.022, c.brass),
    box(1.84, -0.32, 2.82, 0.62, 0.64, 0.405, c.green),
    ...valves(),
  ]);
}
function valves() {
  return [
    tube(p(0.25, 0, 2.88), p(0.25, 0, 3.08), 0.167, c.green),
    ...sides.flatMap((s) => [
      tube(
        p(0.25, s * 0.12, 3.04),
        p(0.25, s * 0.12, g.valve.z),
        0.045,
        c.brass,
      ),
      tube(p(0.25, s * 0.12, 3.19), p(0.25, s * 0.12, 3.28), 0.076, c.black),
    ]),
    tube(p(-0.02, 0, 3.34), p(0.56, 0, 3.34), 0.023, c.black),
    tube(p(0.25, -0.16, 3.34), p(0.25, 0.16, 3.34), 0.023, c.black),
  ];
}
function fittings(s: number) {
  const y = s * 0.46;
  return g3Part('pipes:' + s, [
    tube(p(-0.32, y, 2.91), p(6.17, y, 2.91), 0.018, c.greenLight),
    ...[0.42, 1.65, 2.65, 3.87, 4.87, 5.26, 6.06].map((x) =>
      tube(p(x, s * 0.15, 2.91), p(x, y, 2.91), 0.017, c.black),
    ),
    ...feed(s, s * 0.703),
    ...[0.06, 0.29, 0.51, 0.73, 0.95].map((x) =>
      tube(p(x, s * 0.54, 2.52), p(x, s * 0.63, 2.52), 0.044, c.greenLight),
    ),
    box(5.43, s * 0.661 - 0.02, 2.46, 0.5, 0.04, 0.28, c.black),
    ...sand(s),
  ]);
}
function sand(s: number) {
  const y = s * 0.765;
  return [
    tube(p(2.15, s * 0.32, 3.07), p(2.15, y, 2.91), 0.024, c.green),
    ...line(
      [
        [2.15, 2.91],
        [1.99, 2.24],
        [2.03, 2.08],
        [2.67, 1.61],
      ],
      y,
      c.green,
      0.024,
    ),
    ...line(
      [
        [2.67, 1.61],
        [2.87, 1.22],
        [2.89, 0.55],
        [2.7, 0.14],
      ],
      y,
      c.red,
      0.024,
    ),
  ];
}
function pump() {
  const at = (z: number) => p(3.45, 1.05, z);
  return g3Part('pump', [
    box(3.28, 0.88, 1.61, 0.34, 0.34, 0.05, c.black),
    tube(at(1.66), at(2.2), 0.132, c.black),
    ...[1.74, 1.87, 2.16].map((z) =>
      tube(at(z), at(z + 0.043), 0.152, c.greenLight),
    ),
    tube(at(2.04), p(3.45, 0.56, 2.04), 0.038, c.black),
  ]);
}

function stack() {
  return uprightRevolve(
    g.chimney.x,
    0,
    [
      [2.86, 0.31],
      [2.99, 0.23],
      [3.22, 0.18],
      [3.25, 0.204],
      [3.29, 0.18],
      [4.12, 0.238],
      [4.13, 0.28],
      [4.19, 0.28],
      [4.19, 0.235],
      [4.29, 0.235],
      [4.29, 0.186],
      [4.13, 0.16],
    ],
    c.black,
  );
}

function feed(s: number, y: number) {
  return [
    ...line(
      [
        [-0.32, 2.82],
        [0.02, 2.82],
        [0.12, 2.7],
        [3.69, 2.7],
        [3.83, 2.65],
        [3.87, 2.55],
        [3.87, 2.09],
        [3.98, 2.01],
        [4.59, 2.01],
      ],
      y,
      c.greenLight,
      0.029,
    ),
    tube(p(4.59, y, 2.01), p(4.59, s * 0.53, 2.01), 0.059, c.green),
  ];
}
