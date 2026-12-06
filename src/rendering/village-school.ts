import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { estateMesh } from './worker-estate-mesh';
import { estateShell } from './worker-estate-shell';
import { estateRoof } from './worker-estate-roof';
import { estateDormers } from './worker-estate-dormers';
import {
  ESTATE as H,
  ESTATE_BAYS,
  estateOpenings,
  estateWall,
  estateWindow,
} from './worker-estate-layout';
import type { EstateOpening } from './worker-estate-layout';

export const SCHOOL_SIGN = {
  text: 'VOLKSSCHULE',
  z: 3.98,
  height: 0.44,
  width: 7.2,
};
const TIMBER = 0x5d4532;
const SLATE = 0x4f5a63;

const classroom = (x: number): EstateOpening => ({
  x,
  z: 1.15,
  width: 1.3,
  height: 2.3,
});

function schoolFront(): EstateOpening[] {
  return [
    ...[-8.1, -6.2, -4.3, 4.3, 6.2, 8.1].map(classroom),
    { x: 0, z: H.base, width: 1.4, height: 2.9, door: true },
    estateWindow(-1.9, 1.45),
    estateWindow(1.9, 1.45),
    ...ESTATE_BAYS.map((x) => estateWindow(x, 4.65)),
  ];
}

function schoolWalls() {
  const side = [-2.2, 2.2].flatMap((x) => [
    classroom(x),
    estateWindow(x, 4.65),
  ]);
  return [
    estateWall('front', H.width, 0, H.depth / 2, 0, schoolFront()),
    estateWall(
      'back',
      H.width,
      0,
      -H.depth / 2,
      Math.PI,
      estateOpenings(false),
    ),
    estateWall('east', H.depth, H.width / 2, 0, -Math.PI / 2, side),
    estateWall('west', H.depth, -H.width / 2, 0, Math.PI / 2, side),
  ];
}

function schoolSign(): Part {
  const { z, height, width } = SCHOOL_SIGN,
    trim = (bottom: number) =>
      box(-width / 2 - 0.06, 0, bottom, width + 0.12, 0.05, 0.06, 0xd9c79a);
  return {
    id: 'house:school-sign',
    parent: 'house',
    origin: point(0, H.depth / 2),
    anchors: { lettering: point(0, 0.09, z) },
    shapes: [
      box(
        -width / 2,
        0,
        z - height / 2,
        width,
        0.07,
        height,
        0x2f4a3c,
        'stationPaint',
      ),
      trim(z - height / 2 - 0.06),
      trim(z + height / 2),
    ],
  };
}

const BELFRY_BASE = H.eave + H.rise - 0.5;
const BELFRY_TOP = BELFRY_BASE + 1.9;
const wood = (x: number, y: number, z: number, w: number, h: number) =>
  box(x - w / 2, y - w / 2, z, w, w, h, TIMBER, 'platformWood');

function belfryRoof(): Part['shapes'] {
  const top = BELFRY_TOP,
    rim = [-1, 1, 1, -1].map((sx, i) =>
      point(sx * 0.85, i < 2 ? -0.85 : 0.85, top),
    );
  return [
    ...rim.map((p, i) =>
      surface(
        [p, rim[(i + 1) % 4], point(0, 0, top + 1.5)],
        SLATE,
        'roofingFelt',
      ),
    ),
    tube(
      point(0, 0, top + 1.5),
      point(0, 0, top + 2.1),
      0.025,
      0x34483e,
      'platformIron',
    ),
  ];
}

function belfry(): Part {
  const base = BELFRY_BASE;
  return {
    id: 'house:belfry',
    parent: 'house',
    origin: point(),
    anchors: { bell: point(0, 0, base + 1.1) },
    shapes: [
      wood(0, 0, base, 1.4, 0.9),
      ...[-0.6, 0.6].flatMap((x) =>
        [-0.6, 0.6].map((y) => wood(x, y, base + 0.9, 0.14, 1.0)),
      ),
      tube(point(0, 0, base + 1.0), point(0, 0, base + 1.5), 0.22, 0x6f5a2a),
      ...belfryRoof(),
    ],
  };
}

export function villageSchoolParts(): Part[] {
  return estateMesh([
    {
      id: 'house',
      origin: point(),
      shapes: [],
      anchors: {
        west: point(-H.width / 2),
        east: point(H.width / 2),
        ridge: point(0, 0, H.eave + H.rise),
      },
    },
    ...estateShell(schoolWalls(), [0]),
    ...estateRoof(),
    ...estateDormers(),
    schoolSign(),
    belfry(),
  ]);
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
