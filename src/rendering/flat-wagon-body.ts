import { flatInside, FLAT_INTERIOR_GRAY } from './flat-wagon-interior';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import {
  flatDeckEnd,
  flatWagonPart as part,
  FLAT_RED as red,
  FLAT_BLACK as black,
  type FlatWagonSpec,
} from './flat-wagon-spec';
export function flatWagonBody(s: FlatWagonSpec) {
  const rear = flatDeckEnd(s, -1),
    front = flatDeckEnd(s, 1);
  const xs = Array.from(
    { length: s.stakes },
    (_, i) => rear + 0.12 + ((front - rear - 0.24) * i) / (s.stakes - 1),
  );
  return [
    part('deck', [
      box(
        rear,
        -s.halfWidth,
        1.26,
        front - rear,
        s.halfWidth * 2,
        0.04,
        FLAT_INTERIOR_GRAY,
        'wagonInteriorWood',
      ),
    ]),
    ...[-1, 1].flatMap((side) => xs.map((x, i) => stake(s, x, side, i))),
    ...(s.rail ? loadingSills(s) : lowWalls(s, xs)),
  ];
}
function stake(s: FlatWagonSpec, x: number, side: number, i: number) {
  const y = side * (s.halfWidth + 0.09),
    color = s.rail ? black : red;
  return part(
    'stake:' + side + ':' + i,
    [
      box(
        -0.075,
        -0.055,
        1.05,
        0.15,
        0.11,
        s.rail ? 1.65 : 2.1,
        color,
        s.rail ? undefined : 'coachPaint',
      ),
      box(-0.1, -0.08, 1.03, 0.2, 0.16, 0.28, black),
      tube(
        point(0, -side * 0.02, 1.08),
        point(0, -side * 0.35, 0.85),
        0.025,
        black,
      ),
    ],
    point(x, y),
  );
}
function lowWalls(s: FlatWagonSpec, xs: number[]) {
  return [
    ...[-1, 1].map((side) => part('side-wall:' + side, sideWall(s, xs, side))),
    ...[-1, 1].map((e) => part('end-wall:' + e, endWall(s, e))),
  ];
}
function sideWall(s: FlatWagonSpec, xs: number[], side: number) {
  const y = side * s.halfWidth;
  return [
    flatInside(
      box(
        flatDeckEnd(s, -1),
        y - 0.035,
        1.26,
        flatDeckEnd(s, 1) - flatDeckEnd(s, -1),
        0.07,
        0.41,
        red,
        'coachPaint',
      ),
      side > 0 ? 'yMin' : 'yMax',
    ),
    ...xs.map((x) =>
      box(
        x - 0.018,
        y + side * 0.045 - 0.013,
        1.3,
        0.036,
        0.026,
        0.37,
        0x6a3b31,
      ),
    ),
  ];
}
function endWall(s: FlatWagonSpec, e: number) {
  const x = flatDeckEnd(s, e);
  return [
    flatInside(
      box(
        x - (e > 0 ? 0.08 : 0),
        -s.halfWidth,
        1.26,
        0.08,
        2 * s.halfWidth,
        0.46,
        red,
        'coachPaint',
      ),
      e > 0 ? 'xMin' : 'xMax',
    ),
    ...[-0.86, 0.86].map((y) =>
      box(
        x + e * 0.07 - 0.07,
        y - 0.04,
        1.25,
        0.14,
        0.08,
        1.9,
        red,
        'coachPaint',
      ),
    ),
  ];
}
function loadingSills(s: FlatWagonSpec) {
  return [
    part(
      'loading-sills',
      [-5, -3, -1, 1, 3, 5].map((x) =>
        box(
          x - 0.07,
          -s.halfWidth,
          1.3,
          0.14,
          s.halfWidth * 2,
          0.094,
          FLAT_INTERIOR_GRAY,
          'wagonInteriorWood',
        ),
      ),
    ),
  ];
}
