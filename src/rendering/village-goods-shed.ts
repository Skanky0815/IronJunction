import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { GOODS_SHED_TRACK } from '../simulation/world-goods-shed';
import { gableWall, longWall } from './village-goods-shed-walls';
import type { ShedFrame } from './village-goods-shed-walls';
import { freeRampShapes, rampStockItems } from './village-goods-ramp';
import { STOCK_STEPS, shownShare } from './stock-levels';

type Shape = Part['shapes'][number];
const BRICK = 0xa2654b;
const PLINTH = 0x7d4a38;
const DECK = 0x9c8a6c;
const POST = 0x6b5038;
const FELT = 0x55606a;

export const GOODS_SHED = {
  width: 24,
  depth: 8,
  floor: 1.1,
  eave: 4.6,
  rise: 1.5,
  trackRamp: 2,
  roadRamp: 1.5,
  freeRamp: 30,
  trackGap: 1.7,
};
const G = GOODS_SHED;
const HALF = { x: G.width / 2, y: G.depth / 2 };
const FRAME: ShedFrame = {
  halfX: HALF.x,
  halfY: HALF.y,
  floor: G.floor,
  eave: G.eave,
};

export const GOODS_SHED_SITE = {
  x: GOODS_SHED_TRACK.endX + 28,
  y: GOODS_SHED_TRACK.y - G.trackGap - G.trackRamp - HALF.y,
  angle: 0,
};
export const GOODS_SHED_SIGNS = [
  { text: 'GÜTERABFERTIGUNG', x: 0, side: -1 },
  { text: 'GÜTERSCHUPPEN', x: 0, side: 1 },
];
export const GOODS_SHED_SIGN_Z = 4.2;

const roofZ = (y: number) => G.eave + G.rise - (Math.abs(y) * G.rise) / HALF.y;
const wood = (x: number, y: number, z: number, [w, d, h]: number[], c = POST) =>
  box(x, y, z, w, d, h, c, 'platformWood');

function body(): Shape[] {
  return [
    box(-HALF.x, -HALF.y, 0, G.width, G.depth, G.floor, PLINTH, 'hutBrick'),
    box(
      -HALF.x,
      -HALF.y,
      G.floor,
      G.width,
      G.depth,
      G.eave - G.floor,
      BRICK,
      'hutBrick',
    ),
    ...[-1, 1].map((s) =>
      surface(
        [
          point(s * HALF.x, -HALF.y, G.eave),
          point(s * HALF.x, HALF.y, G.eave),
          point(s * HALF.x, 0, G.eave + G.rise),
        ],
        BRICK,
        'hutBrick',
      ),
    ),
  ];
}

function deck(x0: number, length: number, y0: number, depth: number): Shape[] {
  const top = G.floor - 0.1,
    posts = Math.round(length / 2);
  return [
    wood(x0, y0, top, [length, depth, 0.1], DECK),
    wood(x0, y0 + (y0 > 0 ? depth - 0.2 : 0), top - 0.25, [length, 0.2, 0.25]),
    ...Array.from({ length: posts + 1 }, (_, i) => x0 + (i * length) / posts)
      .map((x) => Math.min(x, x0 + length - 0.18))
      .map((x) => wood(x, y0 + depth / 2 - 0.09, 0, [0.18, 0.18, top - 0.25])),
  ];
}

function ramps(): Shape[] {
  const road = -HALF.y - G.roadRamp,
    steps = [0, 1, 2, 3].map((i) =>
      wood(
        -HALF.x - 1.2 + i * 0.3,
        road + 0.1,
        (i * G.floor) / 4,
        [1.2 - i * 0.3, G.roadRamp - 0.2, G.floor / 4],
        DECK,
      ),
    );
  return [
    ...deck(-HALF.x, G.width, HALF.y, G.trackRamp),
    ...deck(-HALF.x, G.width, road, G.roadRamp),
    ...steps,
    ...freeRampShapes(freeRamp()),
  ];
}

function roof(): Shape[] {
  const x = HALF.x + 0.4,
    edges = [HALF.y + G.trackRamp + 0.3, -(HALF.y + G.roadRamp - 0.2)],
    p = (px: number, y: number) => point(px, y, roofZ(y) + 0.05);
  return edges.flatMap((edge) =>
    Array.from({ length: 10 }, (_, i) => {
      const a = (edge * i) / 10,
        b = (edge * (i + 1)) / 10;
      return surface(
        [p(-x, a), p(x, a), p(x, b), p(-x, b)],
        i % 2 ? FELT : 0x4c565f,
        'roofingFelt',
      );
    }),
  );
}

function brackets(): Shape[] {
  const y = HALF.y + G.trackRamp;
  return [-9.6, -4.8, 0, 4.8, 9.6].map((x) =>
    tube(
      point(x, HALF.y + 0.05, G.eave - 1.2),
      point(x, y, roofZ(y)),
      0.07,
      0x5b6166,
      'platformWood',
    ),
  );
}

function signBoards(): Shape[] {
  return GOODS_SHED_SIGNS.map(({ x, side }) =>
    box(
      x - 4.2,
      side < 0 ? -HALF.y - 0.1 : HALF.y + 0.05,
      GOODS_SHED_SIGN_Z - 0.19,
      8.4,
      0.05,
      0.38,
      0x2f4a3c,
      'stationPaint',
    ),
  );
}

export const freeRamp = () => ({
  x0: HALF.x,
  length: G.freeRamp,
  back: -2,
  front: HALF.y + G.trackRamp,
  height: G.floor,
});

export const GOODS_SHED_STOCK_ID = 'house:goods-shed:stock';

export function goodsShedStockPart(level: number): Part {
  return {
    id: GOODS_SHED_STOCK_ID,
    parent: 'house',
    origin: point(),
    shapes: shownShare(rampStockItems(freeRamp()), level).flat(),
  };
}

export function goodsShedParts(): Part[] {
  return [
    { id: 'house', origin: point(), shapes: [] },
    {
      id: 'house:goods-shed',
      parent: 'house',
      origin: point(),
      anchors: {
        ramp: point(0, HALF.y + G.trackRamp, G.floor),
        ridge: point(0, 0, G.eave + G.rise),
      },
      shapes: [
        ...body(),
        ...[-1, 1].flatMap((s) => [
          ...longWall(FRAME, s),
          ...gableWall(FRAME, s),
        ]),
        ...ramps(),
        ...roof(),
        ...brackets(),
        ...signBoards(),
      ],
    },
    goodsShedStockPart(STOCK_STEPS),
  ];
}
