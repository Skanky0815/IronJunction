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

type Shape = Part['shapes'][number];
const BRICK = 0xa2654b;
const TIMBER = 0x6b5038;
const FELT = 0x59677f;
const WATER = 0x4d6461;

const gate = (width: number, height: number): HouseOpening => ({
  x: 0,
  z: H.base,
  width,
  height,
  door: true,
});

function rootPart(units: number): Part {
  return {
    id: 'house',
    origin: point(),
    shapes: [],
    anchors: {
      west: point(-houseWidth(units) / 2),
      east: point(houseWidth(units) / 2),
      ridge: point(0, 0, H.eave + H.rise),
    },
  };
}

function walls(units: number, front: HouseOpening[]) {
  const w = houseWidth(units),
    d = H.depth,
    ends = () => [houseWindow(0)];
  return [
    houseWall('front', w, 0, d / 2, 0, front),
    houseWall('back', w, 0, -d / 2, Math.PI, houseOpenings(units, false)),
    houseWall('east', d, w / 2, 0, -Math.PI / 2, ends()),
    houseWall('west', d, -w / 2, 0, Math.PI / 2, ends()),
  ];
}

const pent = (
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  low: number,
  high: number,
) =>
  surface(
    [
      point(x0, y0, high),
      point(x1, y0, low),
      point(x1, y1, low),
      point(x0, y1, high),
    ],
    FELT,
    'roofingFelt',
  );

function remise(): Part {
  const x0 = -houseWidth(2) / 2,
    x1 = x0 - 4,
    y = H.depth / 2;
  return {
    id: 'house:remise',
    parent: 'house',
    origin: point(),
    shapes: [
      ...[-y + 0.2, y - 0.2].flatMap((py) =>
        [x1 + 0.2, (x0 + x1) / 2].map((px) =>
          box(px - 0.1, py - 0.1, 0, 0.2, 0.2, 2.6, TIMBER, 'platformWood'),
        ),
      ),
      box(x1, -y, 2.5, 4, 0.15, 0.15, TIMBER, 'platformWood'),
      pent(x0, x1 - 0.3, -y - 0.3, y + 0.3, 2.7, 3.4),
    ],
  };
}

function shoeingStand(): Part {
  const y0 = -1.4,
    y1 = 1.4;
  const post = (x: number, y: number) =>
    box(x - 0.08, y - 0.08, 0, 0.16, 0.16, 1.9, TIMBER, 'platformWood');
  const rail = (x: number, z: number) =>
    box(x - 0.05, y0, z, 0.1, y1 - y0, 0.1, TIMBER, 'platformWood');
  return {
    id: 'house:shoeing-stand',
    parent: 'house',
    origin: point(-8.5, 0),
    shapes: [
      ...[-0.45, 0.45].flatMap((x) => [
        post(x, y0),
        post(x, y1),
        rail(x, 1.1),
        rail(x, 1.7),
      ]),
      box(-0.55, y1 - 0.05, 1.8, 1.1, 0.1, 0.1, TIMBER, 'platformWood'),
    ],
  };
}

function forgeChimney(): Part {
  return {
    id: 'house:forge-chimney',
    parent: 'house',
    origin: point(3.6, -H.depth / 2 + 0.6),
    anchors: { top: point(0, 0, 8.2) },
    shapes: [
      box(-0.45, -0.45, 0, 0.9, 0.9, 8, BRICK, 'hutBrick'),
      box(-0.55, -0.55, 8, 1.1, 1.1, 0.2, 0x6d4636, 'hutBrick'),
    ],
  };
}

export function smithyParts(): Part[] {
  return [
    rootPart(2),
    ...workerHouseShell(2, walls(2, [gate(2.6, 2.7), houseWindow(3.4)])),
    ...workerHouseRoof(2),
    remise(),
    shoeingStand(),
    forgeChimney(),
  ];
}

const TOWER_Y = -H.depth / 2 - 1.1;
const TOWER_TOP = 10.6;

function towerRoof(): Shape[] {
  const y = TOWER_Y,
    top = TOWER_TOP,
    rim = [-1, 1, 1, -1].map((sx, i) =>
      point(sx * 1.35, y + (i < 2 ? -1.35 : 1.35), top),
    );
  return [
    box(-1.25, y - 1.25, top - 0.15, 2.5, 2.5, 0.15, 0xc9bfa5, 'platformStone'),
    ...rim.map((p, i) =>
      surface(
        [p, rim[(i + 1) % 4], point(0, y, top + 1.8)],
        0x8a3f2d,
        'hutBrick',
      ),
    ),
  ];
}

function hoseTower(): Part {
  const y = TOWER_Y;
  return {
    id: 'house:hose-tower',
    parent: 'house',
    origin: point(),
    anchors: { top: point(0, y, TOWER_TOP + 1.8) },
    shapes: [
      box(-1.1, y - 1.1, 0, 2.2, 2.2, TOWER_TOP, BRICK, 'hutBrick'),
      ...[3.2, 6.2, 9.0].map((z) =>
        box(-0.12, y - 1.12, z, 0.24, 0.04, 0.7, 0x2c2a26),
      ),
      ...towerRoof(),
    ],
  };
}

export function firehouseParts(): Part[] {
  return [
    rootPart(1),
    ...workerHouseShell(1, walls(1, [gate(2.8, 2.95)])),
    ...workerHouseRoof(1),
    hoseTower(),
  ];
}

export function pondParts(): Part[] {
  const ring = Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    return point(Math.cos(a) * 4.5, Math.sin(a) * 3.6, 0.04);
  });
  return [
    { id: 'house', origin: point(), shapes: [] },
    {
      id: 'house:pond',
      parent: 'house',
      origin: point(),
      shapes: [
        surface(ring, WATER),
        ...ring.map((p, i) => {
          const q = ring[(i + 1) % ring.length];
          return tube(
            point(p.x, p.y, 0.15),
            point(q.x, q.y, 0.15),
            0.12,
            TIMBER,
            'platformWood',
          );
        }),
      ],
    },
  ];
}
