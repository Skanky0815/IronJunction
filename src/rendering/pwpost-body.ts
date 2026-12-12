import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { postWindowWall } from './pwpost-windows';
import { PWPOST as P, PWPOST_DOORS, pwpostPart } from './pwpost-spec';
export function pwpostBody() {
  return [
    ...[-1, 1].map((side) => pwpostPart(`wall:${side}`, sideWall(side))),
    ...[-1, 1].map((end) =>
      pwpostPart(`body-end:${end}`, [
        box(
          end < 0 ? P.cabEnd : P.end - 0.08,
          -1.4,
          end < 0 ? P.floor : 1.17,
          end < 0 ? 0.08 : 0.155,
          2.8,
          P.eaves - (end < 0 ? P.floor : 1.17),
          P.paint,
          'coachPaint',
        ),
      ]),
    ),
  ];
}
function sideWall(side: number) {
  const y = side * 1.4 - 0.045;
  return [
    ...postWindowWall(P.cabEnd, -2.64, side, -4.21, 0.55, false),
    box(
      -1.46,
      y,
      P.floor,
      3.02,
      0.09,
      P.eaves - P.floor,
      P.paint,
      'coachPaint',
    ),
    ...postWindowWall(2.74, P.end, side, 4.25, 0.55, true),
    ...PWPOST_DOORS.flatMap((x) => [
      box(x - 0.63, y, P.floor, 0.05, 0.11, P.eaves - P.floor, P.dark),
      box(x + 0.58, y, P.floor, 0.05, 0.11, P.eaves - P.floor, P.dark),
    ]),
    ...[-4.4, -3.25, -0.5, 0.8, 3.4, 4.99].map((x) =>
      box(x, side * 1.46 - 0.01, 1.31, 0.025, 0.02, 2.03, P.dark),
    ),
    ...sideRails(side),
    box(-3.6, side * 1.53 - 0.012, 2.23, 0.17, 0.024, 0.024, P.black),
  ];
}
function sideRails(side: number) {
  return [
    [P.cabEnd + 0.06, -2.72],
    [-1.4, 1.5],
    [2.8, 5.15],
  ].flatMap(([start, end]) => [
    tube(
      point(start, side * 1.53, 1.92),
      point(end, side * 1.53, 1.92),
      0.018,
      P.black,
    ),
    ...[start + 0.06, end - 0.06].map((x) =>
      tube(
        point(x, side * 1.45, 1.92),
        point(x, side * 1.53, 1.92),
        0.018,
        P.black,
      ),
    ),
  ]);
}
