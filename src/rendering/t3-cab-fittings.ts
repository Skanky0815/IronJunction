import { point as p } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { T3_CAB } from './t3-spec';

import {
  iron,
  nickel,
  pipeSteel,
  ebony,
  red,
  blackened,
  type Shapes,
  axle,
  upright,
  pipe,
} from './cab-hardware';
export * from './cab-hardware';
function valve(y: number, z: number, r: number) {
  const x = -2.163;
  const at = (i: number) =>
    p(
      x,
      y + r * Math.cos((i * Math.PI) / 6),
      z + r * Math.sin((i * Math.PI) / 6),
    );
  return [
    axle(-1.945, y, z, 0.042, 0.07, nickel),
    axle(-2, y, z, 0.014, 0.168, nickel),
    ...Array.from({ length: 12 }, (_, i) => tube(at(i), at(i + 1), 0.012, red)),
    ...[0, 2, 4].map((i) => tube(at(i), at(i + 6), 0.009, red)),
    axle(x + 0.012, y, z, 0.019, 0.03, nickel),
  ];
}
function waterGlass(y: number) {
  return [
    box(-1.96, y - 0.058, 2.025, 0.04, 0.116, 0.455, ebony),
    upright(-1.999, y, 2.08, 0.33, 0.029, 0xe3eada),
    upright(-2.01, y, 2.08, 0.204, 0.026, 0x7f9895),
    ...[-1, 1].map((side) =>
      upright(-2.023, y + side * 0.042, 2.08, 0.33, 0.007, nickel),
    ),
    ...[2.05, 2.44].flatMap((z) => [
      axle(-1.86, y, z, 0.047, 0.145, nickel),
      upright(-2, y, z - 0.036, 0.072, 0.051, nickel),
    ]),
    ...Array.from({ length: 7 }, (_, i) =>
      box(-2.039, y - 0.033, 2.105 + i * 0.046, 0.002, 0.019, 0.004, iron),
    ),
  ];
}
const crown = (i: number, x: number) =>
  p(
    x,
    0.615 * Math.cos((i * Math.PI) / 18),
    2.31 + 0.47 * Math.sin((i * Math.PI) / 18),
  );
function lowerCasing() {
  return box(
    -1.93,
    -0.615,
    T3_CAB.floorZ,
    0.125,
    1.23,
    2.31 - T3_CAB.floorZ,
    iron,
    'iron',
  );
}
function casing() {
  return [
    lowerCasing(),
    surface(
      Array.from({ length: 19 }, (_, i) => crown(18 - i, -1.93)),
      iron,
      'iron',
    ),
    ...Array.from({ length: 18 }, (_, i) =>
      surface(
        [
          crown(i, -1.93),
          crown(i + 1, -1.93),
          crown(i + 1, -1.805),
          crown(i, -1.805),
        ],
        iron,
        'iron',
      ),
    ),
    ...Array.from({ length: 19 }, (_, i) => {
      const { y, z } = crown(i, -1.93);
      return axle(-1.93, y * 0.936, z - 0.036, 0.014, 0.012, 0x63696a);
    }),
  ];
}
function plumbing() {
  return [
    ...valve(-0.698, 2.77, 0.076),
    ...valve(-0.305, 2.801, 0.082),
    ...valve(0.592, 2.768, 0.074),
    ...glassAndPipes(),
    ...pipe(
      [
        p(-1.945, -0.305, 2.8),
        p(-1.946, -0.305, 2.909),
        p(-1.94, -0.181, 2.909),
      ],
      0.023,
    ),
    ...[-1, 1].flatMap((side) =>
      pipe(
        [
          p(-1.97, side * 0.178, 2.946),
          p(-1.97, side * 0.178, 2.8),
          p(-1.97, side * 0.256, 2.736),
          p(-1.97, side * 0.256, 2.514),
        ],
        0.012,
      ),
    ),
  ];
}
function glassAndPipes() {
  return [
    ...waterGlass(0.437),
    ...pipe(
      [p(-1.94, 0.36, 2.565), p(-1.969, 0.432, 2.562), p(-1.993, 0.437, 2.44)],
      0.019,
    ),
    ...pipe(
      [p(-2.01, 0.436, 2.05), p(-2.028, 0.521, 2.012), p(-2.036, 0.522, 1.48)],
      0.014,
    ),
  ];
}
export const trainValve = { x: -2.09, y: 0.82, z: 2.41 },
  locoValve = { x: -2.02, y: 1.04, z: 2.54 };
export const wheel = { x: -2.355, y: 0.701, z: 2.135, r: 0.188 };
function pedestal({ x, y, z }: typeof trainValve) {
  return [
    upright(x, y, 1.47, z - 1.6, 0.031, pipeSteel),
    upright(x, y, z - 0.19, 0.18, 0.057, blackened),
    upright(x, y, z - 0.113, 0.022, 0.071, nickel),
    upright(x, y, z - 0.066, 0.041, 0.086, ebony),
    upright(x, y, z - 0.025, 0.014, 0.078, nickel),
    upright(x, y, z - 0.011, 0.056, 0.031, blackened),
    upright(x, y, z + 0.045, 0.014, 0.021, nickel),
    ...pipe(
      [
        p(x, y, z - 0.15),
        p(x - 0.075, y - 0.039, z - 0.21),
        p(x - 0.075, y - 0.039, 1.52),
      ],
      0.014,
    ),
    ...pipe(
      [p(x, y, z - 0.12), p(-1.92, y, z - 0.12), p(-1.92, y, 1.47)],
      0.014,
    ),
  ];
}
function steeringStand() {
  const { x, y, z } = wheel;
  return [
    box(x + 0.064, y - 0.065, 1.475, 0.15, 0.13, 0.66, ebony, 'iron'),
    axle(-1.86, y, z, 0.043, 0.48, iron),
    axle(x + 0.19, y, z, 0.096, 0.134, blackened),
    axle(x + 0.06, y, z, 0.065, 0.054, nickel),
    ...[0.055, 0.128, 0.202].map((d) =>
      axle(x + 0.2 + d, y, z, 0.055, 0.016, nickel),
    ),
  ];
}
export const regulatorMount = p(-2.175, 0, 2.395);
export const drainMount = p(-2.155, -0.41, 1.55);
function leverBases() {
  const { y, z } = regulatorMount,
    d = drainMount;
  return [
    axle(-1.93, y, z, 0.109, 0.111, ebony),
    axle(-2.041, y, z, 0.086, 0.044, nickel),
    axle(-2.084, y, z, 0.065, 0.089, blackened),
    axle(-2.173, y, z, 0.04, 0.026, nickel),
    box(d.x, d.y - 0.058, 1.478, 0.154, 0.116, d.z - 1.478, ebony, 'iron'),
    axle(d.x + 0.12, d.y, d.z, 0.047, 0.121, iron),
    axle(d.x, d.y, d.z, 0.029, 0.022, nickel),
  ];
}
export function cabFittings(): Shapes {
  return [
    ...casing(),
    ...plumbing(),
    ...pedestal(trainValve),
    ...pedestal(locoValve),
    ...steeringStand(),
    ...leverBases(),
    box(-3.972, -1.19, 1.461, 2.15, 2.38, 0.017, 0x746e5f, 'iron'),
  ];
}
