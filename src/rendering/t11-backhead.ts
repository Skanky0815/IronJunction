import { point as p, type Vec3 } from './modular/assembly';
import { surface, box, tube } from './platform-primitives';
import {
  axle,
  ebony,
  nickel,
  red,
  pipe,
  ring,
  iron,
  upright,
  blackened,
  type Shapes,
} from './cab-hardware';
import { brass, copper, blue, spokes } from './t11-cab-controls';
import {
  trainValve,
  locoValve,
  regulator,
  drains,
  wheel,
} from './t11-cab-layout';
import { T11 } from './t11-spec';

const steel = 0x535756;
const arch = (i: number, x: number, r = 0.738) =>
  p(
    x,
    r * Math.cos((i * Math.PI) / 20),
    T11.boilerZ + T11.boilerLift + r * Math.sin((i * Math.PI) / 20),
  );
function shell() {
  const rim = Array.from({ length: 21 }, (_, i) => arch(i, -2.196));
  return [
    surface(
      [p(-2.196, -0.738, 1.58), p(-2.196, 0.738, 1.58), ...rim],
      0x383c3e,
      'iron',
    ),
    ...rim
      .slice(1)
      .flatMap((b, i) => [
        surface([rim[i], b, arch(i + 1, -1.51), arch(i, -1.51)], iron, 'iron'),
        tube(rim[i], b, 0.014, steel),
        axle(
          -2.196,
          arch(i, -2.2, 0.673).y,
          arch(i, -2.2, 0.673).z,
          0.013,
          0.012,
          steel,
        ),
      ]),
    ...shellSides(),
  ];
}
function shellSides() {
  return [-1, 1].flatMap((s) => [
    box(-2.196, s * 0.722 - 0.016, 1.58, 0.68, 0.032, 1.13, iron, 'iron'),
    upright(-2.2, s * 0.71, 1.6, 1.1, 0.022, blackened),
    ...Array.from({ length: 7 }, (_, i) =>
      axle(-2.196, s * 0.635, 1.65 + i * 0.127, 0.014, 0.013, steel),
    ),
  ]);
}
function door() {
  const x = -2.277,
    z = 1.974;
  return [
    box(-2.257, -0.416, 1.611, 0.062, 0.832, 0.635, ebony, 'iron'),
    axle(-2.253, 0, z, 0.276, 0.042, blackened),
    ...ring(-2.298, 0, z, 0.257, 0.027, steel, 36),
    axle(-2.3, 0, z, 0.222, 0.036, ebony),
    ...doorBolts(z),
    ...[-1, 1].flatMap((s) => [
      box(
        -2.361,
        -0.26,
        z + s * 0.105 - 0.021,
        0.026,
        0.577,
        0.042,
        steel,
        'iron',
      ),
      axle(-2.36, 0.157, z + s * 0.105, 0.014, 0.016, nickel),
      upright(x, 0.317, z + s * 0.105 - 0.062, 0.124, 0.036, iron),
    ]),
    upright(-2.352, 0.306, z - 0.18, 0.36, 0.022, blackened),
    axle(-2.325, -0.255, z, 0.023, 0.174, brass),
    box(-2.51, -0.39, 1.665, 0.263, 0.78, 0.032, iron, 'iron'),
  ];
}
function waterGlass(y: number) {
  return [
    box(-2.27, y - 0.067, 2.426, 0.073, 0.134, 0.456, blackened, 'iron'),
    box(-2.29, y - 0.046, 2.474, 0.028, 0.092, 0.344, nickel),
    box(-2.31, y - 0.03, 2.488, 0.022, 0.06, 0.308, 0x92b5b4),
    box(-2.314, y - 0.03, 2.49, 0.008, 0.06, 0.183, 0x376264),
    ...Array.from({ length: 7 }, (_, i) =>
      box(-2.319, y - 0.029, 2.52 + i * 0.04, 0.006, 0.018, 0.006, ebony),
    ),
    ...[-1, 1].flatMap((s) => [
      upright(-2.323, y + s * 0.049, 2.46, 0.37, 0.009, brass),
      axle(-2.2, y, 2.65 + s * 0.211, 0.047, 0.142, steel),
      axle(-2.34, y, 2.65 + s * 0.211, 0.022, 0.021, brass),
    ]),
  ];
}
function manifold(y: number, z: number, r: number) {
  return [
    axle(-2.193, y, z, r * 0.79, 0.083, iron),
    axle(-2.264, y, z, r * 0.94, 0.032, steel),
    axle(-2.294, y, z, 0.016, 0.083, brass),
    ...spokes(-2.369, y, z, r, brass, 4),
  ];
}
function supplySide(s: number) {
  return [
    ...waterGlass(s * 0.569),
    ...pipe(
      [
        p(-2.267, s * 0.569, 2.44),
        p(-2.28, s * 0.568, 2.35),
        p(-2.29, s * 0.476, 2.257),
        p(-2.27, s * 0.472, 1.65),
      ],
      0.017,
      copper,
    ),
    ...pipe(
      [
        p(-1.54, s * 0.5, 3.55),
        p(-1.76, s * 0.5, 3.55),
        p(-1.893, s * 0.55, 3.45),
        p(-2.16, s * 0.55, 2.95),
        p(-2.31, s * 0.54, 2.89),
      ],
      0.012,
      copper,
    ),
    ...manifold(s * 0.296, 3.005, 0.074),
    ...manifold(s * 0.519, 2.178, 0.054),
  ];
}
function supply() {
  return [
    ...[-1, 1].flatMap(supplySide),
    ...manifold(0.039, 2.931, 0.083),
    box(-2.274, -0.394, 2.919, 0.089, 0.79, 0.092, iron, 'iron'),
    ...pipe(
      [
        p(-2.25, 0.134, 2.97),
        p(-2.257, 0.134, 2.816),
        p(-2.246, 0.239, 2.74),
        p(-2.21, 0.69, 2.62),
        p(-2.16, 0.814, 2.5),
        p(-2.16, 0.814, 1.6),
      ],
      0.044,
      0x747775,
    ),
  ];
}
function brake({ x, y, z }: Vec3) {
  return [
    box(x - 0.054, y - 0.086, z - 0.19, 0.15, 0.172, 0.158, blue, 'iron'),
    upright(x, y, z - 0.247, 0.259, 0.074, blue),
    ...[-0.227, -0.163, -0.053, -0.017].map((h, i) =>
      upright(x, y, z + h, 0.022, 0.093, i === 3 ? brass : 0x326999),
    ),
    upright(x, y, z - 0.014, 0.045, 0.031, nickel),
    box(x - 0.091, y - 0.066, z - 0.13, 0.041, 0.132, 0.048, ebony),
    ...[-1, 1].map((s) =>
      axle(x - 0.052, y + s * 0.061, z - 0.155, 0.009, 0.012, nickel),
    ),
    ...pipe(
      [
        p(x, y + 0.075, z - 0.1),
        p(x + 0.094, y + 0.158, z - 0.1),
        p(x + 0.15, y + 0.158, z - 0.16),
        p(x + 0.18, y + 0.158, 1.61),
      ],
      0.016,
      copper,
    ),
  ];
}
function drives(): Shapes {
  const { y, z } = wheel;
  return [
    axle(-2.196, regulator.y, regulator.z, 0.098, 0.113, blackened),
    axle(-2.31, regulator.y, regulator.z, 0.054, 0.14, brass),
    axle(regulator.x, regulator.y, regulator.z, 0.034, 0.027, nickel),
    box(drains.x, drains.y - 0.064, 1.61, 0.162, 0.128, 0.083, blackened),
    axle(-2.196, drains.y, drains.z, 0.048, 0.246, iron),
    axle(drains.x, drains.y, drains.z, 0.032, 0.024, red),
    axle(-2.196, y, z, 0.083, 0.176, iron),
    axle(-2.37, y, z, 0.032, 0.31, steel),
    ...Array.from({ length: 12 }, (_, i) =>
      axle(-2.384 - i * 0.019, y, z, 0.038, 0.007, nickel),
    ),
    ...brake(trainValve),
    ...brake(locoValve),
    upright(-2.43, 1, 1.59, 0.66, 0.054, ebony),
  ];
}
export const t11Backhead = () => [
  ...shell(),
  ...door(),
  ...supply(),
  ...drives(),
];
function doorBolts(z: number) {
  return Array.from({ length: 12 }, (_, i) =>
    axle(
      -2.3,
      0.244 * Math.cos((i * Math.PI) / 6),
      z + 0.244 * Math.sin((i * Math.PI) / 6),
      0.012,
      0.013,
      0x848078,
    ),
  );
}
