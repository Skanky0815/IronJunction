import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, surface } from './platform-primitives';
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

export type ShopKind = 'grocer' | 'bakery';
export const SHOP_SIGNS: Record<ShopKind, string> = {
  grocer: 'KOLONIALWAREN',
  bakery: 'BÄCKEREI',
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

function shopWalls(kind: ShopKind) {
  const w = houseWidth(UNITS),
    d = H.depth,
    ends = () => [houseWindow(-1.65), houseWindow(1.65)],
    street = [shopWindow(0, 2.0)];
  return [
    houseWall('front', w, 0, d / 2, 0, [
      shopWindow(-3.1),
      shopDoor(0),
      shopWindow(3.1),
    ]),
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
  ];
}
