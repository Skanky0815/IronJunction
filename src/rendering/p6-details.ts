import { G3 as c, g3Part } from './g3-spec';
import { sidePrism } from './g3-shapes';
import { point as p } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { line } from './s3-frame';

const sides = [-1, 1];

export function passengerSixTender(back: number) {
  return g3Part(
    'tender-body',
    [
      box(back, -1.367, 1.21, -2.95 - back, 2.734, 1.18, c.green),
      box(back, -1.27, 2.39, -7.02 - back, 2.54, 0.25, c.green),
      box(-3.19, -1.27, 2.39, 0.24, 2.54, 0.25, c.green),
      ...sides.flatMap((s) => tankSide(s, back)),
      ...sides.flatMap(coalSlope),
    ],
    'tender',
  );
}

function tankSide(s: number, back: number) {
  const y = s * 1.344;
  return [
    box(back, s > 0 ? 1.27 : -1.367, 2.39, -2.95 - back, 0.097, 0.25, c.green),
    box(back, y - 0.04, 2.64, -2.95 - back, 0.08, 0.037, c.greenLight),
    ...[back, -6.84, -4.96, -3.01].map((x) =>
      box(x, s * 1.378 - 0.018, 1.21, 0.06, 0.036, 1.43, c.greenLight),
    ),
    box(-2.95, y - 0.024, 1.21, 0.31, 0.048, 1.34, c.green),
    tube(p(-2.64, y, 2.42), p(-2.64, y, 2.67), 0.021, c.black),
    tube(p(-2.64, y, 2.55), p(-2.23, y, 2.55), 0.018, c.black),
    tube(p(-2.23, y, 1.21), p(-2.23, y, 2.56), 0.021, c.black),
  ];
}

function coalSlope(s: number) {
  const sections = [
    [-7.02, 2.64, 2.59],
    [-5.98, 2.7, 2.61],
    [-4.98, 2.73, 2.62],
    [-3.6, 2.67, 2.6],
    [-3.19, 2.64, 2.59],
  ];
  const center = (i: number) => p(sections[i][0], 0, sections[i][1]);
  const edge = (i: number) => p(sections[i][0], s * 1.27, sections[i][2]);
  return sections.slice(1).map((_, i) => {
    const points = [center(i), center(i + 1), edge(i + 1), edge(i)];
    return surface(s > 0 ? points : points.reverse(), c.black, 'coal');
  });
}

export function roofVent() {
  const rim = [
    [-1.85, 3.91],
    [-0.83, 3.91],
    [-0.72, 3.89],
    [-0.61, 3.83],
    [-0.52, 3.74],
    [-0.48, 3.63],
  ];
  return g3Part('roof-vent', [
    ...sidePrism(
      [
        [-1.79, 3.57],
        [-1.79, 3.91],
        [-0.83, 3.91],
        [-0.72, 3.89],
        [-0.61, 3.83],
        [-0.52, 3.74],
        [-0.46, 3.57],
      ],
      -0.49,
      0.49,
      c.roof,
    ),
    ...sides.flatMap((s) => line(rim, 0.49 * s, c.black, 0.023)),
    box(-1.85, -0.52, 3.91, 1.02, 1.04, 0.031, c.black),
  ]);
}

export function firebox(s: number) {
  const y = s * 0.777;
  return [
    ...fireboxWall(s),
    ...[0.04, 0.88].flatMap((x) => [
      tube(p(x, s * 0.71, 2.96), p(x, s * 0.76, 2.96), 0.103, c.greenLight),
      tube(p(x, s * 0.76, 2.96), p(x, y, 2.96), 0.054, c.black),
    ]),
    ...line(
      [
        [-0.32, 3.15],
        [0.97, 3.15],
        [1.14, 3.1],
        [1.25, 2.98],
        [1.25, 2.77],
        [1.36, 2.66],
        [4.28, 2.66],
      ],
      y,
      c.greenLight,
      0.022,
    ),
    tube(p(4.28, y, 2.66), p(4.28, s * 0.73, 2.66), 0.048, c.green),
  ];
}

export function pilotFrame(s: number) {
  const y = s * 0.53;
  return [
    ...pilotArch(y),
    ...sidePrism(
      [
        [6.72, 1.06],
        [6.89, 1.06],
        [7.04, 0.1],
        [6.96, 0.1],
      ],
      s * 0.82 - 0.05,
      s * 0.82 + 0.05,
      c.red,
    ),
    box(5.91, y - 0.08, 0.37, 0.3, 0.16, 0.29, c.red),
  ];
}

function fireboxWall(s: number) {
  return sidePrism(
    [
      [-0.32, 2.23],
      [-0.32, 3.04],
      [-0.16, 3.13],
      [0.93, 3.13],
      [1.11, 3.07],
      [1.22, 2.93],
      [1.22, 2.23],
    ],
    s > 0 ? 0.52 : -0.72,
    s > 0 ? 0.72 : -0.52,
    c.green,
  );
}

function pilotArch(y: number) {
  const edge = [
    [5.36, 0.52],
    [5.41, 0.77],
    [5.55, 0.97],
    [5.78, 1.11],
    [6.06, 1.16],
    [6.34, 1.11],
    [6.57, 0.97],
    [6.7, 0.77],
  ];
  return edge.slice(1).flatMap(([x, z], i) => {
    const [a, b] = edge[i];
    return sidePrism(
      [
        [a, b],
        [a, 1.54],
        [x, 1.54],
        [x, z],
      ],
      y - 0.055,
      y + 0.055,
      c.red,
    );
  });
}
