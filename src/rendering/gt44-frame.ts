import { LOCO_PAINT as c } from './loco-paint';
import { point as p } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { GT44 } from '../shared/gt44-geometry';

const iron = 0x363735;
const sides = [-1, 1];

function suspension(x: number, s: number) {
  const y = s * 0.58;
  const leaf = s * 0.78;
  return [
    box(x - 0.19, y - 0.085, 0.41, 0.38, 0.17, 0.51, iron),
    box(x - 0.48, leaf - 0.058, 1.29, 0.96, 0.116, 0.045, iron),
    box(x - 0.34, leaf - 0.058, 1.245, 0.68, 0.116, 0.045, c.black),
    box(x - 0.072, (leaf + y) / 2 - 0.17, 1.236, 0.144, 0.34, 0.13, c.black),
    ...sides.map((d) =>
      tube(p(x + d * 0.44, leaf, 1.31), p(x + d * 0.55, y, 1.14), 0.041, iron),
    ),
    tube(p(x - 0.51, y, 1.18), p(x - 0.655, y, 0.42), 0.044, c.black),
    tube(p(x - 0.64, y, 0.54), p(x - 0.66, leaf, 0.54), 0.04, iron),
    box(x - 0.714, leaf - 0.052, 0.45, 0.091, 0.104, 0.32, iron),
    ...(s > 0
      ? [
          tube(
            p(x, -0.83, GT44.radius),
            p(x, 0.83, GT44.radius),
            0.082,
            c.black,
          ),
        ]
      : []),
  ];
}

export function frame(s: number, end: number, axles: number[]) {
  const y = s * 0.58;
  const start = end > 0 ? 0.32 - GT44.spacing : -8.02;
  const length = (end > 0 ? 8.02 - GT44.spacing : -0.32) - start;
  return [
    box(start, y - 0.06, 0.88, length, 0.12, 0.43, c.black, 'locomotivePaint'),
    box(start, y - 0.094, 1.31, length, 0.188, 0.064, iron),
    box(start, y - 0.083, 0.82, length, 0.166, 0.06, iron),
    ...axles.flatMap((x) => suspension(x, s)),
    ...[-5.35, -3.85, -2.35].map((x) =>
      box(x - 0.13, y - 0.06, 0.49, 0.26, 0.12, 0.33, c.black),
    ),
    ...(end > 0
      ? [
          tube(
            p(-4.68, s * 0.63, 1.42),
            p(-1.28, s * 0.63, 1.42),
            0.069,
            c.black,
          ),
          tube(
            p(-1.28, s * 0.63, 1.42),
            p(-0.49, s * 0.63, 1.24),
            0.069,
            c.black,
          ),
        ]
      : []),
  ];
}

function slide() {
  return [
    box(5.62, -0.89, 1.374, 0.86, 1.78, 0.11, c.black),
    box(5.64, -0.87, 1.484, 0.82, 1.74, 0.046, 0x62615b),
  ];
}

export function crossMembers(end: number) {
  const front = end > 0;
  return [
    ...[0.4, 2.35, 3.85, 5.35, 7.18].map((x) =>
      box(end * x - 0.08, -0.52, 0.87, 0.16, 1.04, 0.45, c.black),
    ),
    ...(front
      ? [box(-0.18, -0.245, 1.01, 0.51, 0.49, 0.18, iron), ...slide()]
      : [
          ...[0.88, 1.2].map((z) =>
            box(-0.33, -0.28, z, 0.54, 0.56, 0.12, c.black),
          ),
          tube(p(0, 0, 0.82), p(0, 0, 1.36), 0.105, iron),
          ...sides.map((s) =>
            box(-0.61, s * 0.78 - 0.16, 0.54, 0.55, 0.32, 0.61, c.black),
          ),
        ]),
  ];
}

function handrail(s: number) {
  const at = (x: number, z: number) => p(x, s * 0.71, z);
  const path = [
    at(-0.86, 1.595),
    at(-0.86, 1.85),
    at(-0.81, 1.91),
    at(-0.71, 1.91),
    at(-0.66, 1.85),
    at(-0.66, 1.47),
  ];
  return path.slice(1).map((q, i) => tube(path[i], q, 0.023, iron));
}

export function frontPlatform() {
  return [
    box(-0.69, -1.36, 1.38, 0.77, 2.72, 0.09, c.black, 'cabMetal'),
    box(-1.34, -0.84, 1.374, 0.65, 1.68, 0.156, c.black),
    box(-1.37, -0.88, 1.53, 0.69, 1.76, 0.065, c.black, 'cabMetal'),
    ...sides.flatMap(handrail),
  ];
}
