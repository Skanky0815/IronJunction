import { rodChain } from './flat-rod';
import { XIIH2 as g } from '../shared/s3-geometry';
import { G3 as c, g3Part } from './g3-spec';
import { point as p } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { uprightRevolve, lengthRevolve } from './g3-shapes';
import { line } from './s3-frame';
import { interior } from './s3-interior';
import { lining } from './itv-lining';
import { CAB_GLASS_ALPHA } from './p8-cab-front';
import { paintedInside } from './cab-interior';
const sides = [-1, 1],
  z = 2.67;
export function saxonBody() {
  return [
    g3Part('boiler', boiler()),
    g3Part('smokebox-door', door()),
    ...chimney(),
    ...dome(),
    g3Part('sand-box', [box(3.69, -0.32, 3.41, 0.62, 0.64, 0.415, c.green)]),
    g3Part('safety-valve', valves()),
    ...sides.flatMap((s) => [
      g3Part('pipes:' + s, pipes(s)),
      g3Part('steam-cover:' + s, casing(s)),
      g3Part('cab-wall:' + s, wall(s)),
    ]),
    g3Part('cab-front', front()),
    g3Part('cab-roof', roof()),
    ...interior().map((part) => ({ ...part, origin: p(0, 0, g.cabLift) })),
  ];
}
function boiler() {
  const at = (x: number) => p(x, 0, z);
  return [
    tube(at(-0.35), at(5.96), 0.795, c.green),
    box(-0.38, -0.865, 1.52, 2.14, 1.73, 1.56, c.green),
    box(-0.38, -0.67, 3.08, 2.14, 1.34, 0.425, c.green),
    ...sides.map((s) =>
      tube(p(-0.38, s * 0.65, 3.285), p(1.76, s * 0.65, 3.285), 0.218, c.green),
    ),
    tube(at(5.96), at(7.51), 0.815, c.black),
    ...[1.77, 2.81, 4.1, 5.08, 5.94, 7.44].map((x) =>
      tube(at(x), at(x + 0.044), x > 5.9 ? 0.829 : 0.809, c.black),
    ),
    box(5.63, -0.49, 1.49, 1.75, 0.98, 0.69, c.black),
    ...sides.map((s) =>
      box(6.68, s * 0.75 - 0.05, 3.034, 0.44, 0.1, 0.262, c.black),
    ),
  ];
}
function door() {
  const at = (x: number) => p(x, 0, z);
  return [
    ...lengthRevolve(
      7.51,
      0,
      z,
      [
        [0, 0.818],
        [0.045, 0.813],
        [0.067, 0.729],
        [0.123, 0.704],
        [0.225, 0.095],
        [0.226, 0],
      ],
      c.black,
    ),
    tube(at(7.71), at(7.84), 0.082, c.black),
    tube(
      p(7.82, -0.18, z - 0.065),
      p(7.82, 0.18, z + 0.065),
      0.022,
      c.gearSteel,
    ),
    ...clamps(),
  ];
}
function valves() {
  return [
    ...uprightRevolve(
      0.45,
      0,
      [
        [3.49, 0.28],
        [3.65, 0.258],
        [3.68, 0.27],
      ],
      c.green,
    ),
    ...sides.map((s) =>
      tube(p(0.45, 0.12 * s, 3.66), p(0.45, 0.12 * s, 3.76), 0.082, c.brass),
    ),
    tube(p(0.45, 0.34, 3.45), p(0.45, 0.34, 3.86), 0.033, c.brass),
    tube(p(0.45, 0.34, 3.78), p(0.45, 0.34, 3.91), 0.056, c.brass),
  ];
}
function pipes(s: number) {
  const y = s * 0.937;
  return [
    ...line(
      [
        [-0.34, 3.02],
        [7.35, 3.02],
        [7.44, 2.97],
        [7.44, 1.49],
      ],
      y,
      c.black,
      0.021,
    ),
    ...[0.22, 1.64, 2.95, 4.29, 5.85, 7.28].map((x) =>
      tube(p(x, s * 0.69, 3.02), p(x, y, 3.02), 0.019, c.black),
    ),
    ...steamPipe(s),
    ...sandPipes(s),
    ...reverser(s),
  ];
}
function casing(s: number) {
  const q = (i: number, x: number) => p(x, s * profile[i][1], profile[i][0]);
  return [
    ...profile
      .slice(1)
      .map((_, i) =>
        surface(
          [q(i, 5.57), q(i, 7.25), q(i + 1, 7.25), q(i + 1, 5.57)],
          c.black,
        ),
      ),
    ...[5.57, 7.25].map((x) =>
      surface(
        [
          ...profile.map((_, i) => q(i, x)),
          p(x, s * 0.48, 1.58),
          p(x, s * 0.48, 2.45),
        ],
        c.black,
      ),
    ),
    tube(q(0, 5.57), q(0, 7.25), 0.038, c.black),
    tube(p(6.85, s * 0.78, 2.82), p(7.11, s * 0.864, 2.59), 0.03, c.gearSteel),
  ];
}
function wall(s: number) {
  const y = s * 1.33;
  const panel = (x: number, w: number, b: number, h: number) =>
    box(x, y - 0.02, b, w, 0.04, h, c.green);
  return [
    ...paintedInside(
      [
        panel(-2.04, 1.72, 1.58, 1.045),
        panel(-2.04, 0.63, 1.39, 0.19),
        panel(-2.04, 0.18, 2.625, 0.778),
        panel(-1.48, 0.055, 2.625, 0.778),
        panel(-1.04, 0.72, 2.625, 0.778),
        panel(-2.04, 1.72, 3.403, 0.077),
      ],
      s > 0 ? 'yMin' : 'yMax',
    ),
    ...sideGlass(y),
    ...lining(s, -2.04, 1.72, 1.598, 1.016, 1.355),
    tube(p(-2.055, y, 1.41), p(-2.055, y, 2.61), 0.02, c.gearSteel),
    tube(p(-2.03, y, 2.597), p(-0.33, y, 2.597), 0.026, c.black),
  ];
}
const eave = (y: number) => 3.991 - 0.57 * (y / 1.41) ** 2;
function front() {
  return [
    box(-0.38, -1.34, 1.57, 0.06, 2.68, 1.055, c.green),
    box(-0.38, -0.872, 2.625, 0.06, 1.744, 0.775, c.green),
    ...sides.flatMap((s) => [
      box(-0.38, s * 1.302 - 0.035, 2.625, 0.06, 0.07, 0.775, c.green),
      ...frontGlass(s),
      box(-0.34, s * 1.07 - 0.225, 3.4, 0.155, 0.45, 0.042, c.green),
    ]),
    surface(
      [
        p(-0.32, -1.345, 3.4),
        ...Array.from({ length: 17 }, (_, i) => {
          const y = 1.345 * (i / 8 - 1);
          return p(-0.32, y, eave(y));
        }),
        p(-0.32, 1.345, 3.4),
      ],
      c.green,
    ),
  ];
}
function roof() {
  const at = (i: number, x: number) => {
    const y = 1.41 * (i / 10 - 1);
    return p(x, y, eave(y));
  };
  return [
    ...Array.from({ length: 20 }, (_, i) => [
      surface(
        [at(i, -2.8), at(i, -0.23), at(i + 1, -0.23), at(i + 1, -2.8)],
        c.roof,
      ),
      ...[-2.8, -0.23].map((x) => tube(at(i, x), at(i + 1, x), 0.026, c.black)),
    ]).flat(),
    ...sides.flatMap((s) => [
      tube(p(-2.8, 1.41 * s, 3.42), p(-0.23, 1.41 * s, 3.42), 0.023, c.black),
      box(-1.78, s * 0.59 - 0.195, 3.856, 0.76, 0.39, 0.135, c.roof),
      box(-1.8, s * 0.59 - 0.21, 3.986, 0.79, 0.42, 0.032, c.black),
    ]),
    ...lantern(),
  ];
}

function chimney() {
  return [
    g3Part(
      'chimney',
      uprightRevolve(
        g.chimney.x,
        0,
        [
          [3.41, 0.4],
          [3.56, 0.31],
          [3.64, 0.265],
          [4.12, 0.275],
          [4.19, 0.33],
          [4.24, 0.33],
          [4.24, 0.235],
        ],
        c.black,
      ),
    ),
  ];
}

function dome() {
  return [
    g3Part(
      'steam-dome',
      uprightRevolve(
        2.94,
        0,
        [
          [3.39, 0.51],
          [3.53, 0.46],
          [3.77, 0.46],
          [3.87, 0.396],
          [3.956, 0.24],
          [3.99, 0.045],
        ],
        c.green,
      ),
    ),
  ];
}

function clamps() {
  return [
    ...Array.from({ length: 12 }, (_, i) => {
      const a = (i * Math.PI) / 6,
        y = Math.sin(a),
        h = Math.cos(a);
      return tube(
        p(7.585, y * 0.792, z + h * 0.792),
        p(7.674, y * 0.634, z + h * 0.634),
        0.028,
        c.black,
      );
    }),
    ...[-0.27, 0.27].map((d) =>
      tube(p(7.6, 0.704, z + d), p(7.7, 0.445, z + d), 0.033, c.black),
    ),
  ];
}

function steamPipe(s: number) {
  return [
    ...line(
      [
        [-0.35, 3.19],
        [2.65, 3.19],
        [2.78, 3.13],
        [6.06, 3.13],
        [6.17, 3.03],
      ],
      s * 0.88,
      c.black,
      0.031,
    ),
    tube(p(2.94, s * 0.35, 3.64), p(2.94, s * 0.88, 3.13), 0.032, c.black),
  ];
}

function sandPipes(s: number) {
  return [
    ...line(
      [
        [-0.27, 1.59],
        [-0.19, 1.99],
        [-0.08, 2.06],
        [4.21, 2.06],
        [4.46, 2.14],
        [4.52, 2.46],
      ],
      s * 0.887,
      c.black,
      0.024,
    ),
    ...[3.87, 4.085].flatMap((x, i) => [
      tube(p(x, s * 0.315, 3.75), p(x, s * 0.914, 3.31), 0.027, c.black),
      tube(
        p(x, s * 0.914, 3.31),
        p(x + 0.14 * i, s * 0.914, 1.56),
        0.028,
        c.black,
      ),
    ]),
  ];
}

function reverser(s: number) {
  return [
    ...(s > 0
      ? rodChain(
          [
            p(-0.34, s * 1.04, 2.47),
            p(2.39, s * 1.04, 2.37),
            p(2.44, s * 1.04, 1.8),
            p(3.02, s * 1.04, 1.76),
            p(3.77, s * 1.04, 1.57),
          ],
          c.black,
          0.037,
        )
      : []),
  ];
}

const profile = [
  [2.45, 0.77],
  [2.37, 0.79],
  [2.19, 0.85],
  [1.87, 1.029],
  [1.71, 1.11],
  [1.58, 1.115],
];

function sideGlass(y: number) {
  return [
    {
      ...surface(
        [
          p(-1.43, y, 2.625),
          p(-1.04, y, 2.625),
          p(-1.04, y, 3.404),
          p(-1.43, y, 3.404),
        ],
        c.glass,
      ),
      alpha: CAB_GLASS_ALPHA,
    },
  ];
}

function frontGlass(s: number) {
  return [
    {
      ...surface(
        [
          p(-0.35, s * 0.87, 2.625),
          p(-0.35, s * 1.27, 2.625),
          p(-0.35, s * 1.27, 3.4),
          p(-0.35, s * 0.87, 3.4),
        ],
        c.glass,
      ),
      alpha: CAB_GLASS_ALPHA,
    },
  ];
}

function lantern() {
  return [
    ...uprightRevolve(
      -1.93,
      0,
      [
        [3.97, 0.105],
        [4.105, 0.105],
        [4.13, 0.131],
        [4.16, 0.056],
      ],
      c.black,
    ),
  ];
}
