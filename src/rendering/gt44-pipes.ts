import { GT44_PAINT as c } from './gt44-paint';
import { point as p, type Vec3 } from './modular/assembly';
import { tube } from './platform-primitives';

function run(points: Vec3[], radius: number, color: number) {
  return points.slice(1).map((q, i) => tube(points[i], q, radius, color));
}

function handrail(s: number) {
  const at = (x: number, y = 1.018) => p(x, s * y, 2.98);
  return [
    tube(at(-3.26), at(6.78), 0.024, c.steel),
    ...[-3.04, -1.64, -0.18, 1.27, 2.73, 4.19, 5.08, 6.68].flatMap((x) => [
      tube(at(x, 0.88), at(x), 0.025, c.shadow),
      tube(at(x - 0.034), at(x + 0.034), 0.043, c.iron),
    ]),
    tube(at(6.76), at(6.82), 0.037, c.pin),
  ];
}

function pumpPipe(s: number) {
  const at = (x: number, z: number, y = 0.981) => p(x, s * y, z);
  return run(
    [
      at(-3.26, 2.42),
      at(-2.97, 2.42),
      at(-2.8, 2.35),
      at(-2.7, 2.17),
      at(-2.51, 2.17, 1.21),
    ],
    0.041,
    c.steel,
  );
}

function feedPipe(s: number) {
  const at = (x: number, z: number, y = 0.981) => p(x, s * y, z);
  return [
    ...run(
      [
        at(-3.26, 2.7),
        at(1.11, 2.7),
        at(1.23, 2.74),
        at(1.29, 2.86),
        at(1.29, 2.91, 0.89),
      ],
      0.03,
      c.shadow,
    ),
    tube(at(1.29, 2.8, 0.88), at(1.29, 2.8, 1.04), 0.092, c.green),
    tube(at(1.29, 2.8, 1.04), at(1.29, 2.8, 1.083), 0.051, c.iron),
    ...[-2.81, -1.55, -0.14, 0.92].map((x) =>
      tube(at(x - 0.035, 2.7), at(x + 0.035, 2.7), 0.047, c.rim),
    ),
  ];
}

function frontPipe(s: number) {
  const at = (x: number, z: number, y = 0.985) => p(x, s * y, z);
  return [
    ...run(
      [at(5.64, 2.51, 0.72), at(5.64, 1.78, 0.73), at(5.95, 1.6, 0.43)],
      0.099,
      c.black,
    ),
    ...run(
      [
        at(5.64, 2.98, 1.018),
        at(5.64, 2.69),
        at(5.59, 2.6),
        at(5.48, 2.56),
        at(5.48, 2.56, 0.86),
      ],
      0.029,
      c.iron,
    ),
    tube(at(5.64, 2.86), at(5.64, 3.04), 0.059, c.iron),
    tube(at(5.48, 2.56, 0.909), at(5.48, 2.56, 0.96), 0.07, c.shadow),
  ];
}

export function boilerPipes(s: number) {
  const at = (x: number, z: number, y: number) => p(x, s * y, z);
  return [
    ...handrail(s),
    ...pumpPipe(s),
    ...feedPipe(s),
    ...frontPipe(s),
    ...run(
      [
        at(-1.92, 3.95, 0.31),
        at(-1.92, 3.68, 0.57),
        at(-1.92, 3.43, 0.8),
        at(-2.04, 3.36, 0.82),
        at(-3.26, 3.36, 0.82),
      ],
      0.037,
      c.shadow,
    ),
  ];
}

export function sandPipe(s: number) {
  const at = (x: number, z: number, y: number) => p(x, s * y, z);
  return [
    ...run(
      [
        at(3.12, 3.91, 0.5),
        at(3.19, 3.73, 0.69),
        at(3.19, 3.37, 0.906),
        at(3.19, 2.82, 1.106),
        at(3.26, 2.65, 1.106),
        at(3.63, 2.29, 1.07),
        at(3.68, 2.05, 1.04),
      ],
      0.032,
      c.shadow,
    ),
    tube(at(3.12, 3.91, 0.48), at(3.15, 3.83, 0.588), 0.065, c.iron),
    tube(at(3.19, 3.36, 0.67), at(3.19, 3.36, 0.93), 0.031, c.iron),
  ];
}
