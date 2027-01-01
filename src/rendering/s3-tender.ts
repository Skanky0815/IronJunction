import { panelFrame } from './prussian-panel';
import { point } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { G3 as c, g3Part } from './g3-spec';

import { sidePrism } from './g3-shapes';
import { S3 as g } from '../shared/s3-geometry';
import { axles } from './g3-wheels';
const sides = [-1, 1];
function tenderSide(s: number, oldenburg: boolean) {
  const y = s * 1.344;
  return [
    box(-7.12, y - 0.023, 1.21, 4.47, 0.046, 1.16, c.green),
    ...bunkerSide(s),
    box(-7.14, y - 0.037, 2.37, 4.56, 0.074, 0.047, c.green),
    ...(oldenburg
      ? [-6.72, -5.5, -4.28, -3.06].map((x) =>
          box(
            x - 0.016,
            s * 1.371 - 0.009,
            1.23,
            0.032,
            0.018,
            1.14,
            c.greenLight,
          ),
        )
      : [-7.04, -5.75, -4.46, -3.17].flatMap((x, i) =>
          panelFrame(x, x + (i === 3 ? 0.43 : 1.215), s * 1.37, 1.29, 2.32),
        )),
    ...steps(s),
  ];
}
export function steps(s: number, dx = 0) {
  const y = s * 1.344;
  return [
    ...[-2.62, -2.23].map((x) =>
      box(x + dx - 0.022, y - 0.032, 0.36, 0.044, 0.064, 0.85, c.red),
    ),
    ...[0.35, 0.75, 1.16].map((z) =>
      box(-2.68 + dx, y - 0.136, z, 0.53, 0.272, 0.048, c.darkRed),
    ),
    tube(
      point(-2.64 + dx, y, 1.21),
      point(-2.64 + dx, y, 2.42),
      0.021,
      c.black,
    ),
  ];
}
const bunkerEdge: [number, number][] = [
  [-7.12, 2.37],
  [-7.12, 2.64],
  [-3.29, 2.68],
  [-3.22, 2.665],
  [-3.16, 2.62],
  [-3.13, 2.55],
  [-3.13, 2.37],
];
function bunkerSide(s: number) {
  return [
    ...sidePrism(bunkerEdge, s * 1.27, s * 1.32, c.green),
    tube(
      point(-7.14, s * 1.3, 2.64),
      point(-3.29, s * 1.3, 2.68),
      0.022,
      c.greenLight,
    ),
    box(-3.13, s * 1.09 - 0.13, 2.37, 0.43, 0.26, 0.15, c.green),
    tube(
      point(-2.75, s * 1.3, 2.4),
      point(-2.75, s * 1.3, 2.55),
      0.019,
      c.black,
    ),
    tube(
      point(-3.15, s * 1.3, 2.55),
      point(-2.75, s * 1.3, 2.55),
      0.019,
      c.black,
    ),
  ];
}

function tenderFrame(s: number) {
  const [rear, middle, front] = g.tenderAxles;
  const y = s * 1.04;
  return [
    box(g.rear, y - 0.045, 0.72, g.tenderFront - g.rear, 0.09, 0.42, c.red),
    ...g.tenderAxles.flatMap((x) => axleBox(x, s)),
    ...[rear, middle].flatMap((x, i) =>
      frameOpening(x, g.tenderAxles[i + 1], s),
    ),
    ...equalizer((rear + middle) / 2, s),
    ...post((middle + front) / 2, s, 0.09),
    ...sides.flatMap((d) => {
      const x = d < 0 ? rear : front;
      const end = d < 0 ? g.rear + 0.04 : g.tenderFront;
      return plate(s, [
        [x + d * 0.24, 0.27],
        [x + d * 0.46, 0.55],
        [end, 0.58],
        [end, 0.72],
        [x + d * 0.24, 0.72],
      ]);
    }),
  ];
}

function tenderPrism(
  profile: [number, number][],
  from: number,
  to: number,
  color: number,
) {
  const area = profile.reduce((sum, [x, z], i) => {
    const [u, v] = profile[(i + 1) % profile.length];
    return sum + x * v - z * u;
  }, 0);
  return sidePrism(
    area * (to - from) > 0 ? [...profile].reverse() : profile,
    from,
    to,
    color,
  );
}

function plate(s: number, profile: [number, number][]) {
  return tenderPrism(profile, s * 0.995, s * 1.085, c.red);
}

function post(x: number, s: number, w: number) {
  return plate(s, [
    [x - w, 0.34],
    [x + w, 0.34],
    [x + w * 0.64, 0.41],
    [x + w * 0.64, 0.65],
    [x + w, 0.72],
    [x - w, 0.72],
    [x - w * 0.64, 0.65],
    [x - w * 0.64, 0.41],
  ]);
}

export function frameOpening(a: number, b: number, s: number) {
  return [
    box(a + 0.24, s * 1.04 - 0.045, 0.265, b - a - 0.48, 0.09, 0.075, c.red),
    ...sides.flatMap((d) => {
      const x = d < 0 ? b : a;
      return plate(s, [
        [x + d * 0.24, 0.34],
        [x + d * 0.24, 0.72],
        [x + d * 0.4, 0.72],
        [x + d * 0.335, 0.665],
        [x + d * 0.32, 0.4],
        [x + d * 0.39, 0.34],
      ]);
    }),
  ];
}

export function axleBox(x: number, s: number) {
  return [
    ...sides.map((d) =>
      box(
        x + d * 0.195 - 0.045,
        s * 1.05 - 0.055,
        0.185,
        0.09,
        0.11,
        0.535,
        c.red,
      ),
    ),
    box(x - 0.15, s * 1.05 - 0.055, 0.185, 0.3, 0.11, 0.055, c.red),
    box(x - 0.144, s * 1.09 - 0.13, 0.31, 0.288, 0.26, 0.31, c.darkRed),
    box(x - 0.106, s * 1.236 - 0.032, 0.36, 0.212, 0.064, 0.205, c.red),
    box(x - 0.13, s * 1.238 - 0.036, 0.54, 0.26, 0.072, 0.045, c.red),
    box(x - 0.066, s * 1.15 - 0.062, 0.61, 0.132, 0.124, 0.29, c.darkRed),
    ...sides.flatMap((d) => spring(x, s, d)),
  ];
}

function spring(x: number, s: number, d: number) {
  const tip = x + d * 0.44;
  return [
    ...tenderPrism(
      [
        [x, 0.805],
        [tip, 0.923],
        [tip, 0.958],
        [x, 0.905],
      ],
      s * 1.09,
      s * 1.204,
      c.darkRed,
    ),
    box(tip - 0.024, s * 1.145 - 0.042, 0.89, 0.048, 0.084, 0.2, c.darkRed),
    box(tip - 0.052, s * 1.125 - 0.06, 1.04, 0.104, 0.12, 0.064, c.red),
  ];
}

function equalizer(x: number, s: number) {
  return [
    ...sides.flatMap((d) => [
      ...sidePrism(
        [
          [x, 0.44],
          [x + d * 0.33, 0.5],
          [x + d * 0.33, 0.575],
          [x, 0.62],
        ],
        s * 1.105,
        s * 1.195,
        c.red,
      ),
      box(
        x + d * 0.33 - 0.022,
        s * 1.15 - 0.035,
        0.5,
        0.044,
        0.07,
        0.45,
        c.darkRed,
      ),
    ]),
    box(x - 0.055, s * 1.14 - 0.067, 0.415, 0.11, 0.134, 0.225, c.darkRed),
    tube(point(x, s * 0.99, 0.53), point(x, s * 1.23, 0.53), 0.041, c.red),
    box(x - 0.05, s * 1.04 - 0.045, 0.34, 0.1, 0.09, 0.38, c.red),
  ];
}

export function ladder(s: number) {
  return [
    ...[-1.18, -0.78].map((a) =>
      tube(
        point(-7.25, s * -a, 1.16),
        point(-7.25, s * -a, 2.73),
        0.023,
        c.black,
      ),
    ),
    ...Array.from({ length: 6 }, (_, i) =>
      box(-7.28, s * 0.98 - 0.22, 1.29 + i * 0.27, 0.133, 0.44, 0.03, c.black),
    ),
  ];
}
export function tender(chassis: boolean, rear = g.rear, oldenburg = false) {
  const base = g3Part(
    'tender-frame',
    [
      ...axles(g.tenderAxles, 0.5, 1.15),
      ...sides.flatMap(tenderFrame),
      box(rear, -1.325, 1.14, g.tenderFront - rear, 2.65, 0.07, c.black),
      box(-2.36, -0.14, 0.92, 0.39, 0.28, 0.12, c.black),
    ],
    'tender',
  );
  return chassis ? [base] : [base, tenderBody(oldenburg)];
}
function tenderBody(oldenburg: boolean) {
  return g3Part(
    'tender-body',
    [
      box(-7.12, -1.321, 1.21, 4.47, 2.642, 1.16, c.green),
      box(-7.12, -1.27, 2.37, 1.06, 2.54, 0.27, c.green),
      ...waterNeck(),
      box(-3.19, -1.27, 2.37, 0.06, 2.54, 0.17, c.green),
      ...sides.flatMap((s) => tenderSide(s, oldenburg)),
      ...sides.flatMap(ladder),
      ...rearFittings(),
      ...sides.flatMap((s) => coal(s)),
    ],
    'tender',
  );
}

export function rearFittings(tank: number = c.black) {
  return [
    tube(point(-7.31, -0.68, 2.04), point(-7.31, 0.68, 2.04), 0.19, tank),
    ...sides.flatMap((s) => [
      box(-7.36, s * 0.5 - 0.035, 1.82, 0.25, 0.07, 0.07, c.black),
      tube(
        point(-7.31, s * 0.5, 2.04),
        point(-7.31, s * 0.56, 2.04),
        0.201,
        c.greenLight,
      ),
      box(-7.15, s * 0.73 - 0.02, 1.21, 0.04, 0.04, 1.16, c.green),
    ]),
    box(-7.18, -1.34, 2.37, 0.08, 2.68, 0.047, c.green),
  ];
}

export function coal(s: number, erfurt = false) {
  const sections = [
    [erfurt ? -7.02 : -6.06, 2.62, 2.59],
    [erfurt ? -5.98 : -5.21, 2.71, 2.61],
    [erfurt ? -4.98 : g.coal.x, g.coal.z, 2.63],
    [-3.6, 2.65, 2.57],
    [-3.19, 2.54, 2.5],
  ];
  const center = (i: number) => point(sections[i][0], 0, sections[i][1]);
  const edge = (i: number) => point(sections[i][0], s * 1.27, sections[i][2]);
  return sections
    .slice(1)
    .map((_, i) =>
      surface(
        [center(i), center(i + 1), edge(i + 1), edge(i)],
        c.black,
        'coal',
      ),
    );
}

export function waterNeck() {
  return [
    ...sides.flatMap((s) => [
      box(-7.045, s * 0.595 - 0.025, 2.64, 0.73, 0.05, 0.125, c.green),
      box(-6.68 + s * 0.34 - 0.025, -0.57, 2.64, 0.05, 1.14, 0.125, c.green),
    ]),
    box(-6.995, -0.57, 2.64, 0.63, 1.14, 0.012, c.black),
  ];
}
