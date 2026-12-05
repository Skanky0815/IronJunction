import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import {
  WORKER_HOUSE as H,
  houseWidth,
  houseUnitCenters,
} from './worker-house-layout';

const roofZ = (y: number) =>
  H.eave + H.rise - (Math.abs(y) * H.rise) / (H.depth / 2);
export function workerHouseRoof(units: number): Part[] {
  return [
    {
      id: 'house:roof',
      parent: 'house',
      origin: point(),
      anchors: {
        ridge: point(0, 0, roofZ(0)),
        eave: point(0, H.depth / 2 + 0.3, roofZ(H.depth / 2 + 0.3)),
      },
      shapes: roofCover(houseWidth(units)),
    },
    ...houseUnitCenters(units).map((x, i) => houseChimney(x, i)),
    {
      id: 'house:drainage',
      parent: 'house',
      origin: point(),
      shapes: drainage(houseWidth(units)),
    },
  ];
}
function roofCover(width: number) {
  const half = H.depth / 2 + 0.32,
    length = width / 2 + 0.3;
  return [
    ...[-1, 1].flatMap((side) =>
      Array.from({ length: 22 }, (_, i) =>
        roofCourse(
          length,
          (side * half * i) / 22,
          (side * half * (i + 1)) / 22,
          i,
        ),
      ).flat(),
    ),
    tube(
      point(-length, 0, roofZ(0) + 0.045),
      point(length, 0, roofZ(0) + 0.045),
      0.095,
      0x8e5840,
      'hutRoof',
    ),
    ...roofVerges(length, half),
  ];
}
function roofVerges(length: number, half: number) {
  return [
    ...[-length, length].flatMap((x) =>
      [-1, 1].map((s) =>
        tube(
          point(x, 0, roofZ(0)),
          point(x, s * half, roofZ(half)),
          0.055,
          0x675342,
          'platformWood',
        ),
      ),
    ),
  ];
}
function roofCourse(length: number, a: number, b: number, row: number) {
  const p = (x: number, y: number, lift: number) =>
    point(x, y, roofZ(y) + lift);
  return [
    surface(
      [
        p(-length, a, 0.03),
        p(length, a, 0.03),
        p(length, b, 0.06),
        p(-length, b, 0.06),
      ],
      row % 3 === 0 ? 0x9a6245 : 0xa2694d,
      'hutRoof',
    ),
    surface(
      [
        p(-length, b, 0.035),
        p(length, b, 0.035),
        p(length, b, 0.06),
        p(-length, b, 0.06),
      ],
      0x79513d,
    ),
  ];
}
function houseChimney(x: number, i: number): Part {
  return {
    id: `house:chimney:${i}`,
    parent: 'house',
    origin: point(x + 0.7, -0.35),
    anchors: { outlet: point(0, 0, 7.06) },
    shapes: [
      box(-0.28, -0.23, 5.95, 0.56, 0.46, 1.02, 0x9a5d44, 'hutBrick'),
      box(-0.32, -0.27, 6.91, 0.64, 0.54, 0.12, 0x965b40, 'hutBrick'),
      box(-0.2, -0.15, 7.035, 0.4, 0.3, 0.006, 0x3b3830),
    ],
  };
}
function drainage(width: number) {
  const y = H.depth / 2 + 0.36,
    z = roofZ(y) - 0.015,
    x = width / 2 - 0.18;
  return [-1, 1].flatMap((s) => [
    tube(
      point(-width / 2 - 0.3, s * y, z),
      point(width / 2 + 0.3, s * y, z),
      0.065,
      0x777d78,
    ),
    ...[-x, x].map((end) =>
      tube(
        point(end, s * (H.depth / 2 + 0.055), 0.16),
        point(end, s * (H.depth / 2 + 0.055), z),
        0.035,
        0x777d78,
      ),
    ),
  ]);
}
