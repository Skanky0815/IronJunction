import { T161 } from '../shared/t161-geometry';
import { VIB as g } from '../shared/vib-geometry';
import { point as p } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { line } from './coupled-motion';
import { handwheel, revolve } from './boiler-shapes';
import { part, sides, black, olive } from './vic-gear';
const iron = 0x424448;
const profile: [number, number][] = [
  [0.055, 0.705],
  [0.105, 0.705],
  [0.164, 0.59],
  [0.205, 0.35],
  [0.22, 0.025],
];
export function doorShapes() {
  const z = T161.boilerZ,
    x = 5.196;
  return [
    tube(p(x, 0, z), p(x + 0.055, 0, z), 0.787, black),
    ...revolve(x, z, profile, black),
    ...handwheel(x + 0.23, z, iron),
    ...[-0.27, 0.12].map((h) =>
      tube(
        p(T161.doorHinge.x, T161.doorHinge.y, z + h),
        p(x + 0.216, -0.17, z + h),
        0.033,
        iron,
      ),
    ),
    ...Array.from({ length: 10 }, (_, i) => {
      const a = (i * Math.PI) / 5;
      const at = (d: number, r: number) =>
        p(x + d, r * Math.cos(a), z + r * Math.sin(a));
      return tube(at(0.062, 0.764), at(0.16, 0.645), 0.031, iron);
    }),
  ];
}
function pipe(s: number) {
  const at = (x: number, y: number, z: number) => p(x, s * y, z);
  return [
    ...line(
      [
        at(3.34, 0.83, 1.65),
        at(3.29, 0.87, 2.49),
        at(3.31, 0.82, 2.92),
        at(3.56, 0.52, 3.27),
        at(3.89, 0.38, 3.39),
      ],
      iron,
      0.026,
    ),
    ...line(
      [at(3.32, 0.82, 2.63), at(4.13, 0.82, 2.63), at(4.26, 0.72, 2.88)],
      iron,
      0.019,
    ),
    tube(at(3.38, 1.08, 1.65), at(3.38, 1.08, 2.18), 0.096, iron),
    tube(at(3.38, 1.08, 2.1), at(3.38, 1.08, 2.25), 0.123, black),
    tube(at(3.38, 1.08, 2.21), at(3.37, 0.72, 2.36), 0.033, iron),
  ];
}
export function frontFittings() {
  return [
    ...sides.flatMap(pipe),
    tube(p(3.56, 0, 3.28), p(3.56, 0, 4.01), 0.046, iron),
    tube(p(3.56, 0, 4.01), p(3.79, 0, 4.01), 0.046, iron),
    tube(p(4.17, -0.39, 3.37), p(4.17, 0.39, 3.37), 0.082, iron),
    tube(p(4.17, -0.31, 3.31), p(4.17, -0.31, 3.53), 0.118, black),
    tube(p(4.17, -0.31, 3.51), p(4.17, -0.31, 3.58), 0.077, iron),
  ];
}
export function cylinderCover(s: number) {
  const y = s * g.cylinder.y;
  const at = (x: number) => p(x, y, 0.88);
  return part('cylinder-cover:' + s, [
    tube(at(4.16), at(4.21), 0.34, iron),
    tube(at(4.21), at(4.25), 0.286, black),
    tube(at(4.25), at(4.3), 0.124, iron),
    box(3.22, y - 0.383, 1.13, 0.61, 0.766, 0.39, olive),
    tube(
      p(3.52, y + s * 0.38, 1.32),
      p(3.52, y + s * 0.408, 1.32),
      0.077,
      iron,
    ),
    tube(
      p(3.24, y + s * 0.392, 1.12),
      p(4.06, y + s * 0.392, 1.12),
      0.026,
      iron,
    ),
  ]);
}
