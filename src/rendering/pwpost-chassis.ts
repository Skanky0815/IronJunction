import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { endFittings } from './goods-wagon-frame';
import { wagonRunningGear } from './goods-wagon-running-gear';
import { PWPOST as P, pwpostPart } from './pwpost-spec';
export function pwpostChassis() {
  return [
    frame(),
    floor(),
    ...[-1, 1].map((end) =>
      pwpostPart(
        `end:${end}`,
        endFittings(end, false, false),
        point(end * P.end),
      ),
    ),
    ...wagonRunningGear(P.axleBase).map((part) => ({
      ...part,
      id: part.id.replace('g10:', 'pwpost:'),
      parent: 'pwpost',
    })),
    pwpostPart('underbody', [
      box(-1.3, -0.75, 0.55, 1.6, 1.5, 0.42, P.iron),
      tube(point(-0.2, -0.7, 0.63), point(1.7, -0.7, 0.63), 0.18, P.iron),
      ...[-3.4, -1.7, 0, 1.7, 3.4].flatMap((x) =>
        [-1, 1].map((side) =>
          box(x - 0.035, side * 1.4 - 0.05, 0.78, 0.07, 0.3, 0.45, P.iron),
        ),
      ),
    ]),
  ];
}

function frame() {
  return pwpostPart(
    'frame',
    [-1, 1].flatMap((side) => [
      box(-P.end, side * 1.17 - 0.06, 0.94, P.end * 2, 0.12, 0.29, P.iron),
      box(-P.end, side * 1.21 - 0.1, 1.21, P.end * 2, 0.2, 0.04, P.black),
      box(
        -P.end + 0.05,
        side * 1.5 - 0.13,
        0.73,
        P.end * 2 - 0.1,
        0.26,
        0.07,
        P.black,
      ),
    ]),
  );
}

function floor() {
  return pwpostPart('floor', [
    box(
      P.cabEnd,
      -1.35,
      1.23,
      P.end - P.cabEnd,
      2.7,
      0.07,
      0x766c52,
      'platformWood',
    ),
  ]);
}
