import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T3, t3Part } from './t3-spec';
import { t3Wheel } from './t3-wheel';

export function t3RunningGear() {
  return [
    ...T3.axles.flatMap((x, i) => [
      t3Part(
        `axle:${i}`,
        [tube(point(0, -0.79, 0.55), point(0, 0.79, 0.55), 0.065, T3.black)],
        point(x),
      ),
      ...[-1, 1].flatMap((side) => t3Wheel(i, side)),
      t3Part(`brakes:${i}`, brakeShoes(x)),
    ]),
    ...[-1, 1].map((side) => t3Part(`springs:${side}`, springs(side))),
  ];
}
function brakeShoes(x: number) {
  return [-1, 1].flatMap((side) =>
    [-1, 1].map((end) =>
      box(
        x + end * 0.49 - 0.045,
        side * 0.78 - 0.04,
        0.29,
        0.09,
        0.08,
        0.29,
        T3.black,
      ),
    ),
  );
}
function springs(side: number) {
  return T3.axles.flatMap((x, i) => [
    ...Array.from({ length: 4 }, (_, j) =>
      box(
        x - 0.38 + j * 0.045,
        side * 0.65 - 0.055,
        1.05 + j * 0.035,
        0.76 - j * 0.09,
        0.11,
        0.028,
        T3.darkRed,
      ),
    ),
    tube(
      point(x, side * 0.65, 0.65),
      point(x, side * 0.65, 1.23),
      0.036,
      T3.red,
    ),
    ...(i < 2
      ? [box(x - 0.27, side * 0.72 - 0.055, 1.37, 0.54, 0.11, 0.08, T3.black)]
      : []),
  ]);
}
