import { bend, southBend, streetEnd } from './ramp-yard';
import { southRoads } from './south-town';
import { PLAZA_OVAL, PIT } from './square';
import type { TownPaving, TownRect } from '../scenery';
import type { Bounds } from '../terrain';
const roads: TownRect[] = [
  [487.1, 99.7, 163.8, 7],
  [487.1, 166.5, 183.9, 7],
  [565.5, 106.7, 7, 59.8],
  [487.1, 106.7, 7, 59.8],
  [643.9, 106.7, 7, 59.8],
  [664, 173.5, 7, 51.5],
  [489.1, 264.5, 5, 30],
  [643.9, 264.5, 5, 35.5],
  [489.1, 289.5, 76.4, 5],
  [572.5, 289.5, 233.5, 5],
  [699.1, 264.5, 7, 35.5],
  [648.9, 259.5, 157.1, 5],
  [800.7, 231, 5.3, 69],
  [672, 219, 134, 12],
];
const corner = [
  [554.6, 231],
  [565.5, 231],
  [565.5, 259.5],
  [563, 259.5],
  [563, 235.3],
  [561.2, 233.5],
  [554.6, 233.5],
].map(([x, y]) => ({ x, y }));
const points = (list: number[][]) => list.map(([x, y]) => ({ x, y }));
const outline = [
  ...points([
    [534.5, 292],
    [603, 292],
    [603, 294.5],
    [580.5, 294.5],
    [580.5, 300],
  ]),
  ...bend({ x: 806, y: 300 }, { x: 833, y: 311 }),
  { x: 905, y: 311 },
  ...streetEnd,
  ...southBend.toReversed(),
  { x: 534.5, y: 317 },
];
export function districtPaving(
  p: Bounds,
  street: { x: number; width: number },
  road: number,
): TownPaving {
  const bakery = street.x + street.width / 2;
  return {
    roads: [...roads, ...southRoads],
    junctions: [
      [470, 219, 202, 12],
      [p.left, p.top, p.right - p.left, p.bottom - p.top],
    ],
    plazas: [{ outline, island: { outer: PLAZA_OVAL, pit: PIT } }],
    walks: [
      [671, 231, 107, 1.7],
      [671, 257.8, 107, 1.7],
      [bakery, road, 598.2 - bakery, 2.5],
      [534.5, 315.5, 69.5, 2.5],
      [558, 318, 22, 11],
    ],
    curbs: curbs(bakery, road),
    corners: [corner],
    innWalk: true,
    toiletWalkFrom: 318,
  };
}

function curbs(bakery: number, road: number): TownRect[] {
  return [
    [671, 231, 107, 0.14],
    [671, 259.36, 107, 0.14],
    [bakery, road, 598.2 - bakery, 0.14],
    [534.5, 315.5, 69.5, 0.14],
    [558, 329, 22, 0.14],
    [565.36, 231, 0.14, 28.5],
  ];
}
