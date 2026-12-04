import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T3 } from './t3-spec';

export function t3CabSteps(side: number) {
  return [
    ...[0.48, 0.86, 1.22].map((z) =>
      box(-3.15, side * 1.14 - 0.15, z, 0.92, 0.3, 0.055, T3.black),
    ),
    ...[-3.1, -2.3].map((x) =>
      tube(
        point(x, side * 1.13, 0.44),
        point(x, side * 1.13, 1.31),
        0.024,
        T3.red,
      ),
    ),
    ...[-3.12, -2.16].flatMap((x) => grab(x, side)),
    tube(
      point(-2.49, side * 1.1, 0.93),
      point(-0.76, side * 1.1, 0.93),
      0.12,
      T3.red,
    ),
  ];
}
function grab(x: number, side: number) {
  const y = side * 1.29;
  return [
    tube(point(x, y, 1.4), point(x, y, 2.38), 0.024, T3.brass),
    ...[1.4, 2.38].map((z) =>
      tube(point(x, side * 1.23, z), point(x, y, z), 0.021, T3.brass),
    ),
    ...Array.from({ length: 12 }, (_, i) => {
      const p = (a: number) =>
        point(x + 0.052 * Math.cos(a), y, 2.43 + 0.065 * Math.sin(a));
      return tube(
        p((i * Math.PI) / 6),
        p(((i + 1) * Math.PI) / 6),
        0.012,
        T3.brass,
      );
    }),
  ];
}
export function t3FrontSteps() {
  const shift = T3.frameFront - 3.6455;
  return [-1, 1].flatMap((side) => [
    box(3.33 + shift, side * 0.94 - 0.13, 0.51, 0.31, 0.26, 0.045, T3.black),
    ...[3.34 + shift, 3.61 + shift].map((x) =>
      tube(
        point(x, side * 0.94, 0.53),
        point(x, side * 0.94, 0.92),
        0.019,
        T3.red,
      ),
    ),
  ]);
}
