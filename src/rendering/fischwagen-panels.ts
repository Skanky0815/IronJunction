import { FISCHWAGEN as G } from '../shared/fischwagen-geometry';
import { point } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';

const pale = 0xeeeade;
const dark = 0x353934;

function paint(side: number) {
  return (
    x: number,
    z: number,
    w: number,
    h: number,
    color: number,
    d = 0.01,
  ) => {
    const y = side * (G.halfWidth + d);
    const corners = [
      point(x, y, z + h),
      point(x + w, y, z + h),
      point(x + w, y, z),
      point(x, y, z),
    ];
    return surface(side > 0 ? corners : corners.reverse(), color);
  };
}

const fishLayers: [number, number[][], number?][] = [
  [
    0x555850,
    [
      [-0.27, 0.035],
      [-0.12, 0.11],
      [0.1, 0.12],
      [0.25, 0.085],
      [0.35, -0.025],
      [0.26, -0.074],
      [0.05, -0.103],
      [-0.13, -0.08],
      [-0.27, -0.025],
    ],
  ],
  [
    0x74756a,
    [
      [-0.24, 0.015],
      [0.16, 0.025],
      [0.29, -0.056],
      [0.05, -0.1],
      [-0.13, -0.076],
    ],
    0.014,
  ],
  [
    0x484c46,
    [
      [-0.4, 0.13],
      [-0.235, 0.03],
      [-0.235, -0.03],
      [-0.4, -0.14],
      [-0.36, 0],
    ],
  ],
  [
    0x474b44,
    [
      [-0.16, 0.095],
      [0.02, 0.195],
      [0.084, 0.11],
    ],
  ],
  [
    0x464941,
    [
      [0.02, -0.05],
      [0.16, -0.024],
      [0.072, -0.157],
    ],
    0.02,
  ],
  [
    0x45473f,
    [
      [-0.19, -0.05],
      [-0.09, -0.064],
      [-0.184, -0.14],
    ],
  ],
];

function carp(x: number, dir: number, side: number) {
  const shape = (color: number, vertices: number[][], depth = 0.009) => {
    const pts = vertices.map(([u, v]) =>
      point(x + dir * u, side * (G.halfWidth + depth), 2.59 + v),
    );
    return surface(dir * side > 0 ? pts : pts.reverse(), color);
  };
  return [
    ...fishLayers.map(([color, points, depth]) => shape(color, points, depth)),
    paint(side)(x + dir * 0.235 - 0.018, 2.605, 0.036, 0.034, 0x191b19, 0.022),
  ];
}

function windowFrame(x: number, side: number) {
  const panel = paint(side);
  return [
    box(
      x - 0.32,
      side * 1.418 - 0.02,
      2.47,
      0.64,
      0.04,
      0.57,
      pale,
      'wagonWhite',
    ),
    panel(x - 0.276, 2.51, 0.552, 0.49, 0x353e40, 0.041),
    ...[1, 2, 3, 4].map((i) =>
      panel(x - 0.286 + i * 0.11, 2.51, 0.019, 0.49, 0xb6b6ac, 0.048),
    ),
    panel(x - 0.32, 2.46, 0.64, 0.035, 0x989589, 0.045),
  ];
}

function crown(side: number) {
  const panel = paint(side);
  const x = -2.96;
  return [
    panel(x - 0.084, 1.96, 0.168, 0.02, dark),
    panel(x - 0.009, 1.98, 0.018, 0.17, dark),
    panel(x - 0.028, 2.12, 0.056, 0.012, dark),
    ...[-1, 1].flatMap((d) =>
      [0.042, 0.092].flatMap((r) => [
        panel(x + d * r - 0.008, 1.98, 0.016, 0.099, dark),
        panel(x + d * (r - 0.014) - 0.019, 2.078, 0.038, 0.016, dark),
      ]),
    ),
  ];
}

function handles(side: number) {
  const grip = (x: number, z: number, depth: number) =>
    point(x, side * (G.halfWidth + depth), z);
  return [-0.61, 0.71].flatMap((x) => [
    tube(grip(x, 2.2, 0.085), grip(x, 2.66, 0.085), 0.017, dark),
    ...[2.2, 2.66].map((z) =>
      tube(grip(x, z, 0), grip(x, z, 0.085), 0.017, dark),
    ),
  ]);
}

export function fishPanels(side: number) {
  const panel = paint(side);
  return [
    ...[-2.96, 3.37].flatMap((x) => windowFrame(x, side)),
    ...carp(-1.6, 1, side),
    ...carp(1.95, -1, side),
    ...crown(side),
    ...handles(side),
    panel(-4.33, 1.23, 0.78, 0.69, dark),
    panel(-4.31, 1.9, 0.74, 0.034, 0x9b998d, 0.016),
    ...[1.79, 2.12].map((z) => panel(-2.11, z, 0.96, 0.012, 0x76746c)),
    ...[-2.11, -1.16].map((x) => panel(x, 1.79, 0.012, 0.34, 0x76746c)),
    ...posts(side),
  ];
}

function posts(side: number) {
  return [
    ...[-3.51, -2.36, -0.97, 1.17, 2.64, 4.12].map((x) =>
      box(
        x,
        side * 1.414 - 0.018,
        1.01,
        0.066,
        0.036,
        2.45,
        pale,
        'wagonWhite',
      ),
    ),
    box(
      G.bodyRear,
      side * 1.38 - 0.024,
      0.97,
      G.bodyFront - G.bodyRear,
      0.048,
      0.25,
      dark,
    ),
  ];
}
