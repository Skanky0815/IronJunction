import { S6 } from '../shared/s3-geometry';
import { point } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { G3 as c, g3Part } from './g3-spec';
import { uprightRevolve, lengthRevolve } from './g3-shapes';
import { pump } from './s4-smokebox';
import { line } from './s3-frame';
import { squareHandleLamp } from './loco-lamp-shapes';

const boilerDrop = 2.75 - S6.boilerZ;

function shell() {
  const at = (x: number) => point(x, 0, 2.75);
  return g3Part('boiler', [
    tube(at(-0.33), at(6.09), 0.819, c.green),
    tube(at(6.09), at(7.7), 0.863, c.black),
    ...[0.76, 1.76, 2.64, 4, 5.48, 6.08, 7.63].map((x) =>
      tube(
        at(x),
        at(x + 0.036),
        x < 6 ? 0.838 : 0.88,
        x < 6 ? c.greenLight : c.black,
      ),
    ),
    box(-0.33, -0.65, 1.25, 1.82, 1.3, 1.14, c.green),
    ...chimney(),
    ...dome(),
    box(S6.sand.x - 0.31, -0.32, 3.47, 0.62, 0.64, 0.33, c.green),
    tube(at(0.04), point(0.04, 0, 3.72), 0.16, c.green),
    ...[-0.12, 0.12].map((y) =>
      tube(point(0.04, y, 3.67), point(0.04, y, 4.08), 0.04, c.brass),
    ),
    tube(point(0.04, -0.16, 4.05), point(0.04, 0.16, 4.05), 0.036, c.black),
  ]);
}
function door() {
  const at = (x: number) => point(x, 0, 2.75);
  return g3Part('smokebox-door', [
    ...lengthRevolve(
      7.68,
      0,
      2.75,
      [
        [0, 0.814],
        [0.06, 0.815],
        [0.09, 0.746],
        [0.432, 0.113],
        [0.44, 0],
      ],
      c.black,
    ),
    tube(at(8.1), at(8.22), 0.066, c.gearSteel),
    tube(point(8.2, 0, 2.58), point(8.2, 0, 2.92), 0.022, c.black),
    ...Array.from({ length: 12 }, (_, i) => {
      const a = (i * Math.PI) / 6;
      const p = (r: number) =>
        point(7.768, r * Math.sin(a), 2.75 + r * Math.cos(a));
      return tube(p(0.72), p(0.846), 0.022, c.black);
    }),
    ...squareHandleLamp(7.61, 0, 3.81, 0.05),
  ]);
}
const coverProfile = [
  [0.851, 2.49],
  [0.94, 2.26 + boilerDrop * 0.3],
  [1.16, 2.03 + boilerDrop * 0.6],
  [1.24, 1.89 + boilerDrop * 0.8],
  [1.26, 1.73 + boilerDrop],
];
function cover(s: number) {
  const at = (x: number, i: number) =>
    point(x, s * coverProfile[i][0], coverProfile[i][1]);
  return [
    ...coverProfile
      .slice(1)
      .map((_, i) =>
        surface(
          [at(5.71, i), at(7.27, i), at(7.27, i + 1), at(5.71, i + 1)],
          c.green,
        ),
      ),
    ...[5.71, 7.27].map((x) =>
      surface(
        [
          point(x, s * 0.57, 1.73 + boilerDrop),
          ...coverProfile.map((_, i) => at(x, i)),
        ],
        c.green,
      ),
    ),
    tube(at(5.71, 0), at(7.27, 0), 0.022, c.greenLight),
  ];
}
function fittings(s: number) {
  const y = s * 0.925,
    mount = (d: number) => point(7.09, s * d, 2.94);
  return g3Part('pipes:' + s, [
    ...cover(s),
    ...highRail(s),
    ...feed(s),
    ...lever(s),
    ...[0.28, 1.67, 2.79, 4.1, 5.52, 6.33, 7.48].map((x) =>
      tube(
        point(x, s * 0.46, 3.27),
        point(x, y, x > 6 ? 3.39 : 3.32),
        0.02,
        c.black,
      ),
    ),
    tube(
      point(6.38, s * 0.8, 3.23),
      point(7.48, s * 0.8, 3.23),
      0.091,
      c.black,
    ),
    tube(mount(0.76), mount(0.884), 0.072, c.black),
  ]);
}
export function cologneEngine() {
  return [
    ...[shell(), door(), fittings(-1), fittings(1)].map((part) => ({
      ...part,
      origin: point(0, 0, -boilerDrop),
    })),
    { ...pump(), origin: point(0.69, 0, 0.14) },
  ];
}

function chimney() {
  return [
    ...uprightRevolve(
      S6.chimney.x,
      0,
      [
        [3.56, 0.36],
        [3.66, 0.267],
        [4.18, 0.285],
        [4.19, 0.315],
        [4.26, 0.315],
        [4.26, 0.226],
        [4.08, 0.226],
      ],
      c.black,
    ),
  ];
}
function dome() {
  return [
    ...uprightRevolve(
      4.79,
      0,
      [
        [3.41, 0.502],
        [3.59, 0.421],
        [3.99, 0.421],
        [4.08, 0.39],
        [4.14, 0.28],
        [4.17, 0.08],
      ],
      c.green,
    ),
  ];
}

function highRail(s: number) {
  return line(
    [
      [-0.33, 3.32],
      [5.87, 3.32],
      [6.06, 3.39],
      [7.67, 3.39],
    ],
    s * 0.925,
    c.black,
    0.021,
  );
}

function feed(s: number) {
  return line(
    [
      [-0.32, 3.26],
      [0.06, 3.17],
      [0.32, 2.55],
      [0.48, 2.44],
      [4.94, 2.44],
      [5.14, 2.56],
      [5.14, 3.16],
    ],
    s * 0.925,
    c.black,
    0.023,
  );
}

function lever(s: number) {
  return line(
    [
      [-0.32, 2.37],
      [1.95, 2.26],
      [3.21, 2.22],
      [3.66, 2.08],
      [3.84, 1.79 + boilerDrop],
    ],
    s * 0.84,
    c.motion,
    0.036,
  );
}
