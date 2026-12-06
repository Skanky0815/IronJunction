import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { whiteWall } from './village-wall';
import {
  SCHOOL_BUILDING,
  schoolBuildingShapes,
} from './village-school-building';

export { SCHOOL_BUILDING } from './village-school-building';
export const SCHOOL_SIGN = {
  text: 'VOLKSSCHULE',
  y: SCHOOL_BUILDING.half.y + SCHOOL_BUILDING.risalit.out,
  z: 3.3,
  height: 0.4,
  width: 5.2,
};
const TIMBER = 0x5d4532;
export const SCHOOL_GROUNDS = {
  west: -17,
  east: 17,
  north: -25.5,
  joint: 4.6,
  wall: { height: 1.5, thickness: 0.4 },
};

function groundsWall(): Shape[] {
  const { west: w, east: e, north: n, joint: j, wall } = SCHOOL_GROUNDS,
    side = SCHOOL_BUILDING.half.x;
  return [
    ...whiteWall(w, n, e, n, wall),
    ...whiteWall(w, n, w, j, wall),
    ...whiteWall(e, n, e, j, wall),
    ...whiteWall(w, j, -side, j, wall),
    ...whiteWall(side, j, e, j, wall),
  ];
}

function schoolSign(): Shape {
  const { y, z, height, width } = SCHOOL_SIGN;
  return box(
    -width / 2,
    y,
    z - height / 2,
    width,
    0.06,
    height,
    0x2f4a3c,
    'stationPaint',
  );
}

type Shape = Part['shapes'][number];

export function villageSchoolParts(): Part[] {
  const { half, ridge } = SCHOOL_BUILDING;
  return [
    {
      id: 'house',
      origin: point(),
      shapes: [],
      anchors: {
        west: point(-half.x),
        east: point(half.x),
        ridge: point(0, 0, ridge),
      },
    },
    {
      id: 'house:school',
      parent: 'house',
      origin: point(),
      shapes: [...schoolBuildingShapes(), schoolSign()],
    },
    {
      id: 'house:school-grounds',
      parent: 'house',
      origin: point(),
      shapes: groundsWall(),
    },
  ];
}

export function horizontalBarPart(parent: string): Part {
  return {
    id: 'horizontal-bar',
    parent,
    origin: point(),
    shapes: [
      ...[-1.1, 1.1].map((x) =>
        tube(point(x, 0, 0), point(x, 0, 2.4), 0.07, TIMBER, 'platformWood'),
      ),
      tube(
        point(-1.15, 0, 2.25),
        point(1.15, 0, 2.25),
        0.02,
        0x34483e,
        'platformIron',
      ),
    ],
  };
}

export type FlagKind = 'reich' | 'prussia';
const FLAG_COLORS: Record<FlagKind, number[]> = {
  reich: [0x1f1f1f, 0xe6e3da, 0xa8302a],
  prussia: [0x1f1f1f, 0xe6e3da],
};
const POLE_TOP = 10;
const CLOTH = { length: 2.7, top: 0.6, bottom: 0.3, folds: 4, depth: 0.09 };

function clothShapes(kind: FlagKind): Part['shapes'] {
  const colors = FLAG_COLORS[kind],
    { length, top, bottom, folds, depth } = CLOTH,
    z0 = POLE_TOP - 0.25,
    edge = (i: number, z: number) => {
      const t = (z0 - z) / length,
        width = top + (bottom - top) * t;
      return point(0.08 + (width * i) / folds, (i % 2) * depth, z);
    };
  return colors.flatMap((color, b) => {
    const zt = z0 - (length * b) / colors.length,
      zb = z0 - (length * (b + 1)) / colors.length;
    return Array.from({ length: folds }, (_, i) =>
      surface(
        [edge(i, zt), edge(i + 1, zt), edge(i + 1, zb), edge(i, zb)],
        color,
      ),
    );
  });
}

export function flagPolePart(parent: string, kind: FlagKind): Part {
  return {
    id: `flag-pole:${kind}`,
    parent,
    origin: point(),
    anchors: { top: point(0, 0, POLE_TOP + 0.25) },
    shapes: [
      box(-0.25, -0.25, 0, 0.5, 0.5, 0.25, 0xb5a180, 'platformStone'),
      tube(point(0, 0, 0.25), point(0, 0, POLE_TOP), 0.07, 0xe4e0d4),
      tube(point(0, 0, POLE_TOP), point(0, 0, POLE_TOP + 0.18), 0.11, 0xc29a44),
      ...clothShapes(kind),
    ],
  };
}
