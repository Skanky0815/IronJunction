import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import {
  WORKER_HOUSE as H,
  houseOpenings,
  houseWall,
  houseWidth,
  houseWindow,
} from './worker-house-layout';
import type { HouseOpening } from './worker-house-layout';
import { workerHouseShell } from './worker-house-shell';
import { workerHouseRoof } from './worker-house-roof';

export type ShopKind = 'grocer' | 'bakery' | 'post';
export const SHOP_SIGNS: Record<ShopKind, string> = {
  grocer: 'KOLONIALWAREN',
  bakery: 'BÄCKEREI',
  post: 'KAISERLICHES POSTAMT',
};
export const SHOP_SIGN = { z: 2.84, height: 0.42, width: 8.6 };

const UNITS = 2;
const BOARD = 0x2f4a3c;
const BRICK = 0xa2654b;

const shopWindow = (x: number, width = 2.3): HouseOpening => ({
  x,
  z: 0.58,
  width,
  height: 1.9,
});
const shopDoor = (x: number): HouseOpening => ({
  x,
  z: H.base,
  width: 1.15,
  height: 2.32,
  door: true,
});

function frontOpenings(kind: ShopKind) {
  const side = (x: number) =>
    kind === 'post' ? houseWindow(x, 0.95, 1.3, 1.8) : shopWindow(x);
  return [side(-3.1), shopDoor(0), side(3.1)];
}

function shopWalls(kind: ShopKind) {
  const w = houseWidth(UNITS),
    d = H.depth,
    ends = () => [houseWindow(-1.65), houseWindow(1.65)],
    street = [shopWindow(0, 2.0)];
  return [
    houseWall('front', w, 0, d / 2, 0, frontOpenings(kind)),
    houseWall('back', w, 0, -d / 2, Math.PI, houseOpenings(UNITS, false)),
    houseWall(
      'east',
      d,
      w / 2,
      0,
      -Math.PI / 2,
      kind === 'bakery' ? street : ends(),
    ),
    houseWall(
      'west',
      d,
      -w / 2,
      0,
      Math.PI / 2,
      kind === 'grocer' ? street : ends(),
    ),
  ];
}

function signShapes(): Part['shapes'] {
  const { z, height, width } = SHOP_SIGN,
    trim = (top: number) =>
      box(-width / 2 - 0.05, 0, top, width + 0.1, 0.04, 0.05, 0xd8cfb4);
  return [
    box(
      -width / 2,
      0,
      z - height / 2,
      width,
      0.06,
      height,
      BOARD,
      'stationPaint',
    ),
    trim(z - height / 2 - 0.05),
    trim(z + height / 2),
  ];
}

function shopFront(): Part[] {
  return [
    {
      id: 'house:shop-sign',
      parent: 'house',
      origin: point(0, H.depth / 2),
      anchors: { lettering: point(0, 0.08, SHOP_SIGN.z) },
      shapes: signShapes(),
    },
    {
      id: 'house:shop-step',
      parent: 'house',
      origin: point(0, H.depth / 2),
      shapes: [
        box(-0.8, 0, 0, 1.6, 0.6, 0.12, 0xb5a180, 'platformStone'),
        box(-0.7, 0, 0.12, 1.4, 0.3, 0.12, 0xb5a180, 'platformStone'),
      ],
    },
  ];
}

function bakehouse(): Part {
  const y0 = -H.depth / 2 - 4.2,
    y1 = -H.depth / 2,
    low = 2.6,
    high = 3.3;
  return {
    id: 'house:bakehouse',
    parent: 'house',
    origin: point(),
    anchors: { chimney: point(1.6, y0 + 0.8, 8.4) },
    shapes: [
      box(-2.6, y0, 0, 5.2, y1 - y0, low, BRICK, 'hutBrick'),
      box(-2.6, y1 - 1.2, low, 5.2, 1.2, high - low, BRICK, 'hutBrick'),
      surface(
        [
          point(-2.8, y0 - 0.25, low),
          point(2.8, y0 - 0.25, low),
          point(2.8, y1, high),
          point(-2.8, y1, high),
        ],
        0x59677f,
        'roofingFelt',
      ),
      box(1.2, y0 + 0.4, 0, 0.8, 0.8, 8.2, BRICK, 'hutBrick'),
      box(1.1, y0 + 0.3, 8.2, 1.0, 1.0, 0.18, 0x6d4636, 'hutBrick'),
      box(-1.4, y0 - 0.02, 0.24, 1.0, 0.04, 2.1, 0x38564a, 'stationPaint'),
    ],
  };
}

const IRON = 0x34483e;
const POST_BLUE = 0x2d4f86;

function roofStand(): Part['shapes'] {
  const ridge = H.eave + H.rise,
    mast = (x: number) =>
      tube(
        point(x, 0, ridge - 0.2),
        point(x, 0, ridge + 2.2),
        0.05,
        IRON,
        'platformIron',
      ),
    arm = (z: number) =>
      tube(point(-2.4, 0, z), point(2.4, 0, z), 0.035, IRON, 'platformIron'),
    insulators = (z: number) =>
      [-2.1, -1.3, -0.5, 0.5, 1.3, 2.1].map((x) =>
        box(x - 0.04, -0.04, z + 0.03, 0.08, 0.08, 0.12, 0xece8dc),
      );
  return [
    mast(-1.9),
    mast(1.9),
    arm(ridge + 1.6),
    arm(ridge + 2.05),
    ...insulators(ridge + 1.6),
    ...insulators(ridge + 2.05),
  ];
}

function postFittings(): Part[] {
  return [
    {
      id: 'house:post-box',
      parent: 'house',
      origin: point(1.25, H.depth / 2),
      shapes: [
        box(-0.2, 0, 1.0, 0.4, 0.22, 0.5, POST_BLUE, 'stationPaint'),
        box(-0.22, 0, 1.5, 0.44, 0.24, 0.05, POST_BLUE, 'stationPaint'),
        box(-0.12, 0.22, 1.36, 0.24, 0.01, 0.03, 0x1d1f1f),
      ],
    },
    {
      id: 'house:telegraph',
      parent: 'house',
      origin: point(),
      shapes: roofStand(),
    },
  ];
}

export function villageShopParts(kind: ShopKind): Part[] {
  const root: Part = {
    id: 'house',
    origin: point(),
    shapes: [],
    anchors: {
      west: point(-houseWidth(UNITS) / 2),
      east: point(houseWidth(UNITS) / 2),
      ridge: point(0, 0, H.eave + H.rise),
    },
  };
  return [
    root,
    ...workerHouseShell(UNITS, shopWalls(kind)),
    ...workerHouseRoof(UNITS),
    ...shopFront(),
    ...(kind === 'bakery' ? [bakehouse()] : []),
    ...(kind === 'post' ? postFittings() : []),
  ];
}
