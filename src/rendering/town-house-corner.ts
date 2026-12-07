import { cornerRoofShapes } from './town-house-corner-roof';
import { townShopOpenings } from './town-house-shop';
import { townBalconies } from './town-house-balcony';
import { townTower } from './town-house-tower';
import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box } from './platform-primitives';
import { townWall, cellarOpenings } from './town-house-walls';
import {
  townHeight,
  townLevel,
  TOWN_BASE_HEIGHT,
  townStreetPaint,
  townWidth,
  TOWN_PALETTES,
  townPart,
  type TownOptions,
} from './town-house-layout';
const footprint = (o: TownOptions) => {
  const w = townWidth(o) / 2;
  return [
    [-w, 4.2],
    [w - 1.8, 4.2],
    [w, 2.4],
    [w, -4.2],
    [-w, -4.2],
    [-w, 4.2],
  ];
};
export function townCornerParts(o: TownOptions): Part[] {
  const outline = footprint(o);
  return [
    ...outline.slice(1).flatMap((b, i) => cornerFacade(o, outline[i], b, i)),
    townPart('corner-roof', cornerRoofShapes(o)),
    ...townTower(townStreetPaint(o)),
    ...(o.bay.startsWith('balcony')
      ? townBalconies(o, (townWidth(o) - 1.8) / 8)
      : []),
    townPart('corner-chimney', [
      box(-2.2, -0.5, townHeight(o) + 1.9, 0.6, 0.6, 1.5, 0x92644c, 'hutBrick'),
    ]),
  ];
}
function cornerFacade(
  o: TownOptions,
  a: number[],
  b: number[],
  index: number,
): Part[] {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const wall = townWall(
    'corner:' + index,
    length - (index >= 3 ? 0.04 : 0),
    townHeight(o),
    cornerOpenings(o, length, index),
    index < 3 ? townStreetPaint(o) : { ...o, palette: 'brick' },
    'town',
    0,
    TOWN_BASE_HEIGHT,
  );
  wall[0].origin = cornerWallOrigin(a, b, index, length);
  wall[0].yaw = Math.atan2(b[1] - a[1], b[0] - a[0]);
  wall.push({
    id: wall[0].id + ':trim',
    parent: wall[0].id,
    origin: point(),
    shapes: cornerTrim(o, length),
  });
  if (index === 1) wall.push(cornerStep(wall[0].id, o.entrance === 'double'));
  return wall;
}
function cornerOpenings(o: TownOptions, length: number, face: number) {
  if (face >= 3) return [];
  const count = face === 1 ? 1 : Math.max(2, Math.floor(length / 2.25));
  const rooms = Array.from({ length: Number(o.floors) }, (_, floor) =>
    floor === 0 && o.use === 'shop' && face !== 1
      ? townShopOpenings(length, false)
      : Array.from({ length: count }, (_, i) =>
          cornerOpening(o, length, face, count, floor, i),
        ),
  ).flat();
  return [
    ...rooms,
    ...(face === 1 || o.use === 'shop'
      ? []
      : cellarOpenings([-length / 4, length / 4])),
  ];
}
function cornerTrim(o: TownOptions, w: number): Part['shapes'] {
  const c = TOWN_PALETTES[o.palette],
    top = townHeight(o);
  return [
    box(
      -w / 2 - 0.04,
      0,
      top - 0.27,
      w + 0.08,
      0.15,
      0.12,
      c.trim,
      'townPlaster',
    ),
    box(
      -w / 2 - 0.07,
      0,
      top - 0.15,
      w + 0.14,
      0.27,
      0.15,
      c.trim,
      'platformStone',
    ),
    ...cornerBelts(o, w),
  ];
}
function cornerStep(parent: string, double: boolean): Part {
  const half = double ? 1.1 : 0.8;
  return {
    id: parent + ':steps',
    parent,
    origin: point(),
    anchors: { entrance: point(0, 0.65, 0.38) },
    shapes: [
      box(-half, 0, 0, half * 2, 0.85, 0.18, 0xa39c8b, 'platformStone'),
      box(
        -half + 0.1,
        0,
        0.18,
        half * 2 - 0.2,
        0.5,
        0.2,
        0xe9dfca,
        'platformStone',
      ),
    ],
  };
}
function cornerBelts(o: TownOptions, w: number) {
  const c = TOWN_PALETTES[o.palette];
  return o.decor === 'plain'
    ? []
    : Array.from({ length: Number(o.floors) - 1 }, (_, i) =>
        box(
          -w / 2,
          0,
          townLevel(i + 1) - 0.18,
          w,
          0.14,
          0.15,
          c.trim,
          'platformStone',
        ),
      );
}

function cornerOpening(
  o: TownOptions,
  length: number,
  face: number,
  count: number,
  floor: number,
  i: number,
) {
  const door = cornerDoor(o, face, floor, i, count);
  const doubleDoor = door && floor === 0 && o.entrance === 'double';
  return {
    x: ((i - (count - 1) / 2) * length) / count,
    z: door
      ? floor === 0
        ? 0.4
        : townLevel(floor) - 0.15
      : townLevel(floor) + 0.8,
    doubleDoor,
    width: door
      ? doubleDoor
        ? 1.7
        : 1.25
      : o.windows === 'narrow'
        ? 0.85
        : 1.13,
    height: door ? (floor === 0 ? 2.8 : 2.5) : 1.65,
    door,
  };
}

function cornerDoor(
  o: TownOptions,
  face: number,
  floor: number,
  i: number,
  count: number,
) {
  return (
    (face === 1 && floor === 0) ||
    (o.bay.startsWith('balcony') &&
      face === 0 &&
      floor > 0 &&
      i === Math.floor(count / 2))
  );
}

function cornerWallOrigin(
  a: number[],
  b: number[],
  index: number,
  length: number,
) {
  const inset = index >= 3 ? 0.015 / length : 0;
  return point(
    (a[0] + b[0]) / 2 - (a[1] - b[1]) * inset,
    (a[1] + b[1]) / 2 - (b[0] - a[0]) * inset,
  );
}
