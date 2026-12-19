import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { endFittings } from './goods-wagon-frame';
import { wagonRunningGear } from './goods-wagon-running-gear';
import { PWPOST as P, pwpostPart } from './pwpost-spec';
export function pwpostChassis({
  endX = P.end,
  axleBase = P.axleBase,
  cabStep = true,
} = {}) {
  return [
    frame(endX),
    floor(P.cabEnd, endX),
    ...[-1, 1].map((end) =>
      pwpostPart(
        `end:${end}`,
        endFittings(end, false, end > 0 || cabStep),
        point(end * endX),
      ),
    ),
    ...wagonRunningGear(axleBase).map((part) => ({
      ...part,
      id: part.id.replace('g10:', 'pwpost:'),
      parent: 'pwpost',
    })),
    pwpostPart('underbody', [
      box(-1.3, -0.75, 0.55, 1.6, 1.5, 0.42, P.iron),
      tube(point(-0.2, -0.7, 0.63), point(1.7, -0.7, 0.63), 0.18, P.iron),
      ...stepHangers(),
    ]),
  ];
}

function frame(endX: number) {
  return pwpostPart(
    'frame',
    [-1, 1].flatMap((side) => [
      box(-endX, side * 1.17 - 0.06, 0.94, endX * 2, 0.12, 0.29, P.iron),
      box(-endX, side * 1.21 - 0.1, 1.21, endX * 2, 0.2, 0.04, P.black),
      box(
        -endX + 0.05,
        side * 1.5 - 0.13,
        0.73,
        endX * 2 - 0.1,
        0.26,
        0.07,
        P.black,
      ),
    ]),
  );
}

function floor(start: number, endX: number) {
  return pwpostPart('floor', [
    {
      ...box(
        start,
        -1.4,
        1.17,
        endX + 0.075 - start,
        2.8,
        P.floor - 1.17,
        0x766c52,
        'platformWood',
      ),
      faceStyles: Object.fromEntries(
        (['xMin', 'xMax', 'yMin', 'yMax'] as const).map((face) => [
          face,
          { color: P.paint, material: 'coachPaint' as const },
        ]),
      ),
    },
  ]);
}

function stepHangers() {
  return [-3.4, -1.7, 0, 1.7, 3.4].flatMap((x) =>
    [-1, 1].map((side) =>
      tube(
        point(x, side * 1.42, 1.2),
        point(x, side * 1.42, 0.8),
        0.022,
        P.iron,
      ),
    ),
  );
}
