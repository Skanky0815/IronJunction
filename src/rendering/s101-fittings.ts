import { sidePrism } from './g3-shapes';
import { S101, compoundApronZ } from '../shared/s3-geometry';
import { point as p } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { G3 as c, g3Part } from './g3-spec';
import { turned } from './s9-hatches';

const skirt = [
  [1.61, 1.235, 6.91, 8.74],
  [1.76, 1.184, 6.915, 8.72],
  [1.96, 1.108, 6.925, 8.69],
  [2.28, 1.036, 6.94, 8.64],
  [2.51, 0.99, 6.95, 8.6],
  [2.66, 0.934, 6.965, 8.57],
  [2.74, 0.866, 6.98, 8.54],
  [2.76, 0.827, 6.99, 8.53],
];
const hatchLeft = S101.numberX - 0.22;
const hatchRight = S101.numberX + 0.22;

function skirtBand(s: number, i: number) {
  const at = (j: number, x: number) => p(x, s * skirt[j][1], skirt[j][0]);
  const [, , a, b] = skirt[i],
    [, , u, v] = skirt[i + 1];
  const span = (l: number, r: number, t: number, w: number) => {
    const vertices = [at(i, l), at(i + 1, t), at(i + 1, w), at(i, r)];
    return surface(s > 0 ? vertices : vertices.reverse(), c.black);
  };
  return i === 2
    ? [span(a, hatchLeft, u, hatchLeft), span(hatchRight, b, hatchRight, v)]
    : [span(a, b, u, v)];
}
function skirtEnd(s: number, k: number) {
  const edge = skirt.map((row) => p(row[k], s * row[1], row[0]));
  return skirt
    .slice(1)
    .map((row, i) =>
      surface(
        [
          edge[i],
          edge[i + 1],
          p(row[k], s * 0.48, row[0]),
          p(skirt[i][k], s * 0.48, skirt[i][0]),
        ],
        c.black,
      ),
    );
}
export function frontSkirt(s: number) {
  return [
    ...skirt.slice(1).flatMap((_, i) => skirtBand(s, i)),
    ...skirtEnd(s, 2),
    ...skirtEnd(s, 3),
    box(hatchLeft, s * 0.83 - 0.025, 1.96, 0.44, 0.05, 0.32, c.darkRed),
    surface(
      [
        p(7.18, s * 1.117, 1.98),
        p(7.18, s * 1.055, 2.26),
        p(7.51, s * 1.055, 2.26),
        p(7.51, s * 1.117, 1.98),
      ],
      c.black,
    ),
    tube(
      p(7.73, s * 0.947, 2.13),
      p(8.65, s * 0.947, 2.13),
      0.032,
      c.gearSteel,
    ),
    tube(p(7.73, s * 0.947, 1.96), p(7.73, s * 0.947, 2.18), 0.049, c.black),
    tube(p(7.11, s * 1.26, 1.61), p(7.11, s * 1.115, 2.37), 0.023, c.black),
    tube(p(6.92, s * 0.91, 2.76), p(8.88, s * 0.91, 2.76), 0.027, c.black),
    tube(p(8.7, s * 0.91, 2.76), p(8.7, s * 0.91, 2.32), 0.027, c.black),
  ];
}
export function frontPlinth() {
  const x = S101.front;
  return [
    ...leadingBlock(),
    ...lampDeck(),
    ...sidePrism(
      [
        [8.22, 1.44],
        [8.22, 2.32],
        [8.81, 2.14],
        [8.88, 1.7],
        [8.95, 1.61],
        [9.05, 1.55],
        [x - 0.14, 1.44],
      ],
      -0.68,
      0.68,
      c.black,
    ),
  ];
}

export function leadingDetails(s: number) {
  const x = S101.leading[1],
    y = s * 1.06;
  return [
    ...wheelCheek(x, s),
    ...[7.23, 7.6].map((a) =>
      tube(p(a, s * 1.29, 0.43), p(a, s * 1.29, 1.56), 0.024, c.red),
    ),
    ...[0.45, 1.21].map((z) =>
      box(7.21, s * 1.29 - 0.065, z, 0.42, 0.13, 0.035, c.red),
    ),
    tube(p(7.25, s * 1.29, 1.52), p(7.51, s * 1.29, 1.18), 0.022, c.red),
    tube(p(6.9, y, 1.2), p(8.68, y, 1.2), 0.034, c.red),
    tube(p(8.68, y, 1.2), p(9.5, y, 0.74), 0.034, c.red),
    tube(p(8.62, y, 1.16), p(8.62, y, 1.54), 0.102, c.red),
    tube(p(6.9, s * 1.155, 0.92), p(7.85, s * 1.155, 0.92), 0.044, c.black),
    box(6.07, s * 1.18 - 0.14, 1.61, 0.85, 0.28, 0.09, c.black),
  ];
}
export function lowerCabWall(s: number) {
  return [
    box(-2.04, s * 1.33 - 0.02, 1.01, 1.72, 0.04, 0.22, c.green),
    box(-2.08, s * 1.33 - 0.05, 0.96, 1.76, 0.1, 0.06, c.red),
  ];
}
export function compoundRear() {
  const z = 2.87;
  return g3Part(
    'tender-rear',
    [
      tube(p(-9.982, -0.83, 2.13), p(-9.982, 0.83, 2.13), 0.18, c.green),
      box(-10.14, -0.94, 2.36, 0.35, 1.88, 0.045, c.black),
      box(-9.81, -0.96, 1.28, 0.05, 1.92, 0.58, c.green),
      box(-8.99, -0.58, z, 0.43, 1.16, 0.27, c.green),
      box(-9, -0.6, z + 0.27, 0.46, 1.2, 0.032, c.greenLight),
      box(-9.8, -1.34, z, 0.035, 2.68, 0.105, c.green),
      ...[-1, 1].flatMap((s) => rearSteps(s, z)),
    ],
    'tender',
    p(0, 0, S101.water.z - 0.15 - z),
  );
}
function rearSteps(s: number, z: number) {
  const arc = Array.from({ length: 7 }, (_, i) =>
    p(
      -9.8 + 0.65 * Math.sin((i * Math.PI) / 12),
      s * (0.65 + 0.65 * Math.cos((i * Math.PI) / 12)),
      z + 0.08,
    ),
  );
  return [
    ...arc.slice(1).map((v, i) => tube(arc[i], v, 0.026, c.greenLight)),
    tube(p(-9.94, s * 1.21, 1.25), p(-9.79, s * 1.21, 1.25), 0.024, c.black),
    box(-9.8, s * 1.345 - 0.018, z, 1.3, 0.036, 0.105, c.green),
    tube(p(-9.94, s * 1.21, 1.25), p(-9.94, s * 1.21, 2.56), 0.024, c.black),
    tube(p(-9.94, s * 1.21, 2.56), p(-9.77, s * 1.18, 2.82), 0.024, c.black),
    box(-10.04, s * 0.74 - 0.035, 1.9, 0.26, 0.07, 0.07, c.black),
    ...[1.57, 1.88, 2.19].map((h) =>
      box(-10.01, s * 1.055 - 0.132, h, 0.22, 0.264, 0.04, c.black),
    ),
  ];
}
export function compoundNeck() {
  const { x, z } = S101.water;
  return [
    box(x - 0.17, -0.58, z - 0.146, 0.34, 1.16, 0.02, c.black),
    ...[-1, 1].flatMap((s) => [
      box(x - 0.2, s * 0.594 - 0.016, z - 0.15, 0.4, 0.032, 0.125, c.green),
      box(x + s * 0.184 - 0.016, -0.58, z - 0.15, 0.032, 1.16, 0.125, c.green),
    ]),
    ...Array.from({ length: 10 }, (_, i) =>
      box(x - 0.17, -0.54 + i * 0.12, z - 0.058, 0.34, 0.013, 0.013, c.steel),
    ),
    ...[-0.1, 0, 0.1].map((d) =>
      box(x + d, -0.58, z - 0.058, 0.013, 1.16, 0.013, c.steel),
    ),
  ];
}
export function compoundLid(water: number) {
  const { x, z } = S101.water;
  return turned(
    g3Part(
      'water-lid',
      [box(x - 0.21, -0.62, z - 0.025, 0.42, 1.24, 0.03, c.green)],
      'tender',
    ),
    p(x + 0.21, 0, z - 0.025),
    -water * 1.49,
    'y',
  );
}

export function compoundFirebox() {
  const x = S101.drivers[1];
  return [
    ...sidePrism(
      [
        [-0.33, 1.48],
        [-0.33, 2.52],
        [x + 0.25, 2.52],
        [x + 0.84, 1.99],
        [x + 0.52, 1.64],
        [1.11, 1.48],
      ],
      -0.64,
      0.64,
      c.green,
    ),
    ...[-1, 1].flatMap((s) => fireboxSide(s, x)),
  ];
}

function fireboxSide(s: number, x: number) {
  const y = s * 0.97;
  return [
    ...sidePrism(
      [
        [-0.325, 1.63],
        [-0.325, 2.46],
        [x + 0.17, 2.46],
        [x + 0.68, 2.02],
        [x + 0.38, 1.77],
        [x - 0.66, 1.63],
      ],
      s * 0.635,
      s * 0.691,
      c.green,
    ),
    box(-0.32, y - 0.048, 1.61, x + 1.23, 0.096, 0.105, c.green),
    box(0.05, y - 0.092, 1.715, 1.04, 0.184, 0.165, c.black),
    ...washoutFittings(s, x),
    ...archPlate(s, x),
  ];
}
function washoutFittings(s: number, x: number) {
  return [
    ...[0.18, 0.43, 0.68, 0.93].map((a) =>
      tube(p(a, s * 0.79, 1.89), p(a, s * 1.04, 1.89), 0.046, c.motion),
    ),
    ...[0.03, 0.31, 0.89, 1.22, x + 0.42].flatMap((a) => [
      tube(p(a, s * 0.68, 2.17), p(a, s * 0.79, 2.17), 0.062, c.motion),
      tube(p(a, s * 0.79, 2.17), p(a, s * 0.805, 2.17), 0.032, c.greenLight),
    ]),
    ...[0.31, 0.89].map((a) =>
      tube(p(a, s * 0.79, 2.17), p(a, s * 0.96, 1.86), 0.018, c.black),
    ),
  ];
}

function archPlate(s: number, x: number) {
  const edge = (i: number, r: number) => {
    const a = Math.PI / 2 + s * (i - 4) * 0.11;
    return p(x + r * Math.cos(a), s * 0.941, S101.radius + r * Math.sin(a));
  };
  return Array.from({ length: 8 }, (_, i) =>
    surface(
      [edge(i, 0.955), edge(i + 1, 0.955), edge(i + 1, 1.023), edge(i, 1.023)],
      c.brass,
    ),
  );
}

function leadingBlock() {
  const end = S101.front;
  return [
    box(6.7, -0.65, 0.58, 2.25, 1.3, 0.94, c.red),
    box(8.95, -0.65, 0.71, end - 8.95 + 0.035, 1.3, 0.315, c.red),
    ...sidePrism(
      [
        [7.1, 0.58],
        [8.95, 0.58],
        [8.95, 0.36],
        [7.33, 0.36],
      ],
      -0.65,
      0.65,
      c.red,
    ),
    box(8.95, -0.65, 1.025, 0.18, 1.3, 0.33, c.red),
    box(end - 0.14, -0.65, 1.025, 0.175, 1.3, 0.33, c.red),
    box(9.13, -0.65, 1.025, end - 9.27, 1.3, 0.12, c.red),
    ...[-1, 1].map((s) =>
      box(7.23, s * 0.662 - 0.012, 0.61, 1.03, 0.024, 0.41, c.red),
    ),
  ];
}

function lampDeck() {
  const x = S101.front - 0.64,
    z = compoundApronZ;
  return [
    box(x + 0.1, -1.35, z - 0.085, 0.575, 2.7, 0.071, c.red),
    box(x + 0.1, -1.35, z - 0.014, 0.62, 2.7, 0.014, c.black),
    ...sidePrism(
      [
        [x - 0.07, 1.53],
        [x - 0.07, 1.604],
        [x, 1.604],
        [x + 0.013, 1.51],
        [x + 0.05, 1.455],
        [x + 0.105, z - 0.014],
        [x + 0.105, z - 0.085],
        [x + 0.03, 1.37],
        [x - 0.032, 1.425],
      ],
      -1.35,
      1.35,
      c.red,
    ),
    ...deckEdge(x, z),
  ];
}
function deckEdge(x: number, z: number) {
  return [
    ...sidePrism(
      [
        [x - 0.025, 1.61],
        [x, 1.61],
        [x + 0.019, 1.512],
        [x + 0.06, 1.46],
        [x + 0.11, z],
        [x + 0.11, z - 0.017],
        [x + 0.049, 1.445],
        [x + 0.004, 1.505],
      ],
      -1.35,
      1.35,
      c.black,
    ),
  ];
}
function wheelCheek(x: number, s: number) {
  const y = s * 0.97;
  const arc = Array.from({ length: 13 }, (_, i) =>
    p(
      x + 0.616 * Math.cos((i * Math.PI) / 12),
      y,
      0.5 + 0.616 * Math.sin((i * Math.PI) / 12),
    ),
  );
  const top = (i: number) =>
    p(arc[i].x, y, arc[i].x > 9.11 ? 1.145 : arc[i].x > 8.94 ? 1.355 : 1.524);
  return [
    ...arc
      .slice(1)
      .flatMap((v, i) => [
        surface(
          s > 0
            ? [arc[i], v, top(i + 1), top(i)]
            : [top(i), top(i + 1), v, arc[i]],
          c.red,
        ),
        tube(arc[i], v, 0.029, c.red),
      ]),
    box(6.99, y - 0.025, 0.57, x - 0.616 - 6.99, 0.05, 0.954, c.red),
    box(7.21, y - 0.055, 0.43, 0.72, 0.11, 0.14, c.red),
    ...[1.23, 1.3, 1.37, 1.44].map((h) =>
      tube(p(8.62, s * 1.06, h), p(8.62, s * 1.06, h + 0.026), 0.118, c.red),
    ),
  ];
}
