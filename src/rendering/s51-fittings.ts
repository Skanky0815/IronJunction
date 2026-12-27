import { G3 as c, g3Part } from './g3-spec';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { line } from './s3-frame';
import { lengthRevolve, sidePrism } from './g3-shapes';

function reservoir() {
  const at = (x: number) => point(x, 0, 3.34);
  return g3Part('air-reservoir', [
    ...airTankShell(),
    ...[4.04, 5.15].flatMap((x) => [
      tube(at(x), at(x + 0.042), 0.33, c.black),
      box(x, -0.17, 2.91, 0.042, 0.34, 0.17, c.black),
    ]),
    ...line(
      [
        [3.96, 3.32],
        [3.86, 3.24],
        [3.77, 2.97],
        [3.72, 2.63],
        [3.72, 2.34],
      ],
      0.25,
      c.black,
      0.023,
    ),
    tube(point(3.72, 0.25, 2.34), point(4.05, 0.935, 2.27), 0.024, c.black),
    tube(at(5.27), point(5.39, 0.14, 2.92), 0.024, c.black),
  ]);
}
function casing(s: number) {
  const contour: [number, number][] = [
    [-0.32, 1.59],
    [-0.32, 2.09],
    [1.84, 2.09],
    [2.08, 2.06],
    [2.27, 1.98],
    [2.45, 1.84],
    [2.69, 1.59],
  ];
  return g3Part('wheel-casing:' + s, [
    ...sidePrism(contour, s * 0.68, s * 0.972, c.green),
    ...line(contour.slice(1), s * 0.972, c.greenLight, 0.023),
    ...line(
      [
        [-0.3, 2.22],
        [1.95, 2.22],
        [2.34, 2.19],
        [2.72, 2.08],
        [3.12, 1.86],
      ],
      s * 0.73,
      c.motion,
      0.043,
    ),
    box(5.15, s * 1.155 - 0.25, 1.6, 0.88, 0.5, 0.055, c.black),
  ]);
}
export function hannoverFittings(bare: boolean) {
  const inner = g3Part(
    'inside-cylinders',
    [-1, 1].flatMap((s) => {
      const at = (x: number) => point(x, s * 0.26, 1.15);
      return [
        tube(at(5.17), at(6.09), 0.213, c.black),
        tube(at(6.09), at(6.15), 0.18, c.motion),
      ];
    }),
  );
  return bare
    ? [inner]
    : [inner, reservoir(), casing(1), casing(-1), pipework(1), pipework(-1)];
}

function airTankShell() {
  return lengthRevolve(
    4.62,
    0,
    3.34,
    [
      [-0.66, 0],
      [-0.65, 0.24],
      [-0.59, 0.32],
      [0.59, 0.32],
      [0.65, 0.24],
      [0.66, 0],
    ],
    c.green,
  );
}

function pipework(s: number) {
  const y = s * 0.75;
  return g3Part('pipes:' + s, [
    tube(point(-0.32, y, 2.4), point(6.36, y, 2.4), 0.023, c.black),
    ...line(feedPath, y, c.black, 0.019),
    ...[0.14, 1.35, 2.96, 4.52, 5.46, 6.32].map((x) =>
      tube(point(x, y, 2.4), point(x, s * 0.65, 2.4), 0.018, c.black),
    ),
    tube(point(6.26, y, 2.15), point(7.23, s * 0.8, 1.36), 0.034, c.black),
    tube(point(6.26, y, 2.15), point(6.26, s * 0.65, 2.15), 0.042, c.black),
    tube(
      point(3.36, s * 0.3, 3.37),
      point(3.36, s * 0.51, 2.96),
      0.019,
      c.black,
    ),
    tube(point(3.36, s * 0.51, 2.96), point(3.5, y, 2.56), 0.019, c.black),
    tube(point(3.5, y, 2.56), point(3.56, s * 0.93, 1.38), 0.019, c.black),
    tube(
      point(3.12, s * 0.73, 1.86),
      point(3.18, s * 0.96, 1.38),
      0.036,
      c.motion,
    ),
  ]);
}

const feedPath = [
  [-0.32, 2.27],
  [4.5, 2.27],
  [4.67, 2.15],
  [6.26, 2.15],
];
