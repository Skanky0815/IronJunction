import { point as p } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { T11 as c, t11Part } from './t11-spec';
import { line } from './coupled-motion';
import { cityLayouts } from './t11-layout';
const iron = c.black;
const curve = [
  [0.63, 2.37],
  [0.79, 2.29],
  [0.93, 2.15],
  [1.04, 1.95],
  [1.135, 1.56],
];
function cover(s: number) {
  const at = (x: number, y: number, z: number) => p(x, s * y, z);
  const edge = (x: number, i: number) => at(x, curve[i][0], curve[i][1]);
  return [
    ...curve
      .slice(1)
      .map((_, i) =>
        surface(
          [edge(3.64, i), edge(4.21, i), edge(4.21, i + 1), edge(3.64, i + 1)],
          iron,
        ),
      ),
    ...[3.64, 4.21].map((x) =>
      surface(
        [
          at(x, 0.48, 1.56),
          at(x, 0.48, 2.37),
          ...curve.map((_, i) => edge(x, i)),
        ],
        iron,
      ),
    ),
    box(3.58, s * 1.13 - 0.09, 1.535, 0.69, 0.18, 0.05, c.black),
    ...[3.66, 3.9, 4.17].map((x) =>
      tube(at(x, 1.17, 1.58), at(x, 1.17, 1.625), 0.032, iron),
    ),
  ];
}
function boilerRail(s: number) {
  const at = (x: number, y: number, z: number) => p(x, s * y, z);
  return [
    tube(at(-1.82, 0.575, 2.72), at(4.36, 0.575, 2.72), 0.018, c.green),
    ...[-1.28, -0.45, 0.49, 1.6, 2.02, 3.33, 4.24].map((x) =>
      tube(at(x, 0.426, 2.66), at(x, 0.575, 2.72), 0.021, iron),
    ),
    ...line(
      [
        at(2.94, 0.28, 2.76),
        at(3.03, 0.28, 2.933),
        at(3.18, 0.28, 2.955),
        at(3.28, 0.28, 2.84),
        at(3.68, 0.22, 2.82),
      ],
      iron,
      0.021,
    ),
    ...cover(s),
  ];
}
function stack() {
  const x = cityLayouts.t91.chimney;
  const at = (r: number, z: number, i: number) =>
    p(
      x + r * Math.cos((i * Math.PI) / 12),
      r * Math.sin((i * Math.PI) / 12),
      z,
    );
  const taper = (r: number, z: number, R: number, Z: number) =>
    Array.from({ length: 24 }, (_, i) =>
      surface(
        [at(r, z, i), at(r, z, i + 1), at(R, Z, i + 1), at(R, Z, i)],
        c.black,
      ),
    );
  return [
    tube(p(x, 0, 2.8), p(x, 0, 2.89), 0.302, c.black),
    ...taper(0.302, 2.89, 0.193, 3.1),
    ...taper(0.193, 3.1, 0.228, 4.12),
    tube(p(x, 0, 3.1), p(x, 0, 3.139), 0.21, iron),
    tube(p(x, 0, 4.115), p(x, 0, 4.155), 0.245, c.black),
  ];
}
export function chimney() {
  return t11Part('chimney', stack());
}
export function boilerFittings() {
  const at = (z: number) => p(-0.64, 0, z);
  return t11Part('boiler-fittings', [
    ...[-1, 1].flatMap(boilerRail),
    tube(at(2.82), at(3.105), 0.095, iron),
    tube(at(3.065), at(3.15), 0.17, c.black),
    tube(at(3.15), at(3.29), 0.18, iron),
    tube(at(3.29), at(3.36), 0.138, iron),
    ...line(
      [p(-0.9, 0, 3.14), p(-0.88, 0, 3.39), p(-0.65, 0, 3.39), at(3.35)],
      c.black,
      0.024,
    ),
  ]);
}
export function roofWhistle() {
  return t11Part('roof-whistle', [
    ...line(
      [
        p(-2.6, 0, 3.89),
        p(-2.6, 0, 4.225),
        p(-2.195, 0, 4.225),
        p(-2.195, 0, 3.89),
      ],
      iron,
      0.017,
    ),
    tube(p(-2.195, 0, 3.89), p(-2.195, 0, 4.15), 0.043, c.brass),
  ]);
}
