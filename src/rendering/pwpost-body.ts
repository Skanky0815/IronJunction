import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { postWindowWall, postSideSurface } from './pwpost-windows';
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
    ...postBadge(side),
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
const EAGLE = [
  [-0.1, 2.62],
  [0.02, 2.58],
  [0.07, 2.69],
  [0.14, 2.69],
  [0.19, 2.58],
  [0.31, 2.62],
  [0.23, 2.49],
  [0.17, 2.51],
  [0.19, 2.31],
  [0.1, 2.38],
  [0.02, 2.31],
  [0.04, 2.51],
  [-0.03, 2.49],
];
function postBadge(side: number) {
  const y = side * 1.49;
  return [
    postSideSurface(
      [
        point(-0.15, y, 2.72),
        point(0.35, y, 2.72),
        point(0.35, y, 2.35),
        point(0.1, y, 2.2),
        point(-0.15, y, 2.35),
      ],
      side,
      0xd1d8ce,
    ),
    postSideSurface(
      EAGLE.map(([x, z]) => point(x, y + side * 0.008, z)),
      side,
      0x303832,
    ),
  ];
}
