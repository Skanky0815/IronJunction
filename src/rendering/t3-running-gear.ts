import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T3, t3Part } from './t3-spec';
import { t3Wheel } from './t3-wheel';

export function t3RunningGear(radius = T3.radius) {
  return [
    ...T3.axles.flatMap((x, i) => [
      t3Part(
        `axle:${i}`,
        [
          tube(
            point(0, -0.79, radius),
            point(0, 0.79, radius),
            0.065,
            T3.black,
          ),
        ],
        point(x),
      ),
      ...[-1, 1].flatMap((side) => t3Wheel(i, side)),
      t3Part(`brakes:${i}`, brakeShoes(x, radius)),
    ]),
    ...[-1, 1].map((side) => t3Part(`springs:${side}`, springs(side, radius))),
  ];
}
function brakeShoes(x: number, radius: number) {
  return [-1, 1].flatMap((side) =>
    [-1, 1].map((end) =>
      box(
        x + end * (radius - 0.06) - 0.045,
        side * 0.78 - 0.04,
        radius - 0.26,
        0.09,
        0.08,
        0.29,
        T3.black,
      ),
    ),
  );
}
function springs(side: number, radius: number) {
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
      point(x, side * 0.65, radius + 0.1),
      point(x, side * 0.65, 1.23),
      0.036,
      T3.red,
    ),
    ...(i < 2
      ? [box(x - 0.27, side * 0.72 - 0.055, 1.37, 0.54, 0.11, 0.08, T3.black)]
      : []),
  ]);
}
