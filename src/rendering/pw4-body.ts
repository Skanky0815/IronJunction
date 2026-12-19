import { profileRibbon } from './profile-solids';
import { pw4BodyHalf } from './pw4-roof-profile';
import { box, tube } from './platform-primitives';
import { point } from './modular/assembly';
import { PW4 as P, pw4Part, pw4Doors, pw4WindowXs } from './pw4-spec';
import { pw4WindowBay } from './pw4-windows';
export function pw4Floor(inset = 0.05) {
  return pw4Part('floor', [
    ...profileRibbon(
      [-P.end, -P.taperEnd, -P.taperStart, P.taperStart, P.taperEnd, P.end],
      (x) => -pw4BodyHalf(x) + inset,
      (x) => pw4BodyHalf(x) - inset,
      1.3,
      0.08,
      0x665c45,
      'platformWood',
    ),
  ]);
}
export function pw4Body() {
  return [
    pw4Floor(),
    ...[-1, 1].map((side) => pw4Part('side:' + side, sideWall(side))),
  ];
}
function sideWall(side: number) {
  return [
    ...pw4WindowBay(-P.taperStart, -4.95, side, pw4WindowXs[0], 0.68),
    ...pw4WindowBay(-3.35, -0.5, side, pw4WindowXs[1], 0.68),
    ...pw4WindowBay(-0.5, 1.1, side, 0.3, 0.56, false),
    ...pw4WindowBay(1.1, 3.35, side, pw4WindowXs[2], 0.68),
    ...pw4WindowBay(4.95, P.taperStart, side, pw4WindowXs[3], 0.68),
    ...pw4Doors.flatMap((x) => [
      ...slidingRails(x, side),
      ...doorSurround(x, side),
    ]),
    ...sidePosts(side),
    ...handrails(side),
    ...stovePanel(side),
  ];
}
function slidingRails(x: number, side: number) {
  return [
    box(x - 0.88, side * 1.5 - 0.04, 3.19, 3.35, 0.08, 0.09, P.black),
    box(x - 0.88, side * 1.5 - 0.04, 1.31, 3.35, 0.08, 0.06, P.black),
  ];
}
function handrails(side: number) {
  return [
    [-P.taperStart, -4.98],
    [-4.88, -3.42],
    [-3.28, 3.28],
    [3.42, 4.88],
    [4.98, P.taperStart],
  ].map(([a, b]) =>
    tube(
      point(a, side * 1.52, 2.14),
      point(b, side * 1.52, 2.14),
      0.018,
      P.black,
    ),
  );
}
function stovePanel(side: number) {
  const x = side > 0 ? 7.05 : -7.05;
  return [
    box(x - 0.23, side * 1.46 - 0.02, 1.37, 0.46, 0.04, 0.69, P.trim),
    box(x - 0.2, side * 1.49 - 0.015, 1.4, 0.4, 0.03, 0.62, P.paint),
    ...[-0.12, 0, 0.12].map((dx) =>
      box(
        x + dx - 0.022,
        side * 1.515 - 0.008,
        1.81,
        0.044,
        0.016,
        0.14,
        P.black,
      ),
    ),
  ];
}

function sidePosts(side: number) {
  return [
    -P.taperStart,
    -6.8,
    -4.95,
    -3.35,
    -0.5,
    1.1,
    3.35,
    4.95,
    6.8,
    P.taperStart,
  ].map((x) =>
    box(
      x - 0.015,
      side * 1.462 - 0.018,
      P.floor,
      0.03,
      0.036,
      P.eaves - P.floor,
      P.trim,
    ),
  );
}

function doorSurround(x: number, side: number) {
  const y = side * 1.45 - 0.11;
  return [
    box(x - 0.84, y, 3.17, 1.68, 0.22, P.eaves - 3.17, P.paint, 'coachPaint'),
    ...[-1, 1].map((e) =>
      box(x + e * 0.82 - 0.02, y, P.floor, 0.04, 0.22, 1.9, P.trim),
    ),
  ];
}
