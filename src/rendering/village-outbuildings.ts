import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';

type Shape = Part['shapes'][number];
const BRICK = 0xa2654b;
const PLINTH = 0x7d4a38;
const TIMBER = 0x6b5038;
const DOOR = 0x3f5a45;

export const ABORT = { width: 5, depth: 3.5, eave: 2.6, rise: 1.2 };
export const ABORT_DOORS = [-1.25, 1.25];
export const ABORT_SIGNS = [
  { text: 'MÄNNER', x: ABORT_DOORS[0] },
  { text: 'FRAUEN', x: ABORT_DOORS[1] },
];
export const ABORT_SIGN_Z = 2.3;

const roofZ = (y: number) =>
  ABORT.eave + ABORT.rise - (Math.abs(y) * ABORT.rise) / (ABORT.depth / 2);

function abortBody(): Shape[] {
  const { width: w, depth: d, eave } = ABORT;
  return [
    box(
      -w / 2 - 0.06,
      -d / 2 - 0.06,
      0,
      w + 0.12,
      d + 0.12,
      0.4,
      PLINTH,
      'hutBrick',
    ),
    box(-w / 2, -d / 2, 0.4, w, d, eave - 0.4, BRICK, 'hutBrick'),
    box(
      -w / 2 - 0.05,
      -d / 2 - 0.05,
      eave - 0.3,
      w + 0.1,
      d + 0.1,
      0.12,
      PLINTH,
      'hutBrick',
    ),
    ...abortGables(),
  ];
}

function abortGables(): Shape[] {
  const { width: w, depth: d, eave } = ABORT;
  return [
    ...[-1, 1].map((s) =>
      surface(
        [
          point((s * w) / 2, -d / 2, eave),
          point((s * w) / 2, d / 2, eave),
          point((s * w) / 2, 0, eave + ABORT.rise),
        ],
        BRICK,
        'hutBrick',
      ),
    ),
  ];
}

function abortRoof(): Shape[] {
  const half = ABORT.depth / 2 + 0.3,
    length = ABORT.width / 2 + 0.3,
    rows = 8,
    p = (x: number, y: number, lift: number) => point(x, y, roofZ(y) + lift);
  return [-1, 1].flatMap((side) =>
    Array.from({ length: rows }, (_, i) => {
      const a = (side * half * i) / rows,
        b = (side * half * (i + 1)) / rows;
      return surface(
        [
          p(-length, a, 0.03),
          p(length, a, 0.03),
          p(length, b, 0.06),
          p(-length, b, 0.06),
        ],
        i % 3 === 0 ? 0x9a6245 : 0xa2694d,
        'hutRoof',
      );
    }),
  );
}

function ridgeVent(): Shape[] {
  const z = ABORT.eave + ABORT.rise;
  return [
    box(-0.45, -0.3, z - 0.1, 0.9, 0.6, 0.45, TIMBER, 'platformWood'),
    ...[-0.2, 0, 0.2].map((x) =>
      box(x - 0.05, 0.3, z + 0.02, 0.1, 0.01, 0.25, 0x2c2a26),
    ),
    box(-0.55, -0.4, z + 0.35, 1.1, 0.8, 0.06, 0x79513d, 'hutRoof'),
  ];
}

function abortFront(): Shape[] {
  const y = ABORT.depth / 2;
  return ABORT_DOORS.flatMap((x) => [
    box(x - 0.55, y, 0, 1.1, 0.4, 0.15, 0xb5a180, 'platformStone'),
    box(x - 0.5, y, 0.15, 1, 0.03, 2.05, 0xc9bfa5, 'platformStone'),
    box(x - 0.42, y + 0.02, 0.15, 0.84, 0.03, 1.95, DOOR, 'platformWood'),
    box(x - 0.3, y + 0.04, 1.75, 0.6, 0.01, 0.12, 0x2c2a26),
    box(
      x - 0.42,
      y,
      ABORT_SIGN_Z - 0.13,
      0.84,
      0.05,
      0.26,
      0x2f4a3c,
      'stationPaint',
    ),
  ]);
}

function abortWindows(): Shape[] {
  const { width: w, depth: d } = ABORT,
    pane = 0xb9c2bd;
  return [
    ...[-1.25, 1.25].map((x) =>
      box(x - 0.35, -d / 2 - 0.03, 1.75, 0.7, 0.03, 0.35, pane),
    ),
    ...[-1, 1].map((s) =>
      box((s * w) / 2 - 0.015, -0.35, 1.75, 0.03, 0.7, 0.35, pane),
    ),
  ];
}

export function abortParts(): Part[] {
  return [
    { id: 'house', origin: point(), shapes: [] },
    {
      id: 'house:abort',
      parent: 'house',
      origin: point(),
      anchors: { ridge: point(0, 0, ABORT.eave + ABORT.rise) },
      shapes: [
        ...abortBody(),
        ...abortRoof(),
        ...ridgeVent(),
        ...abortFront(),
        ...abortWindows(),
      ],
    },
  ];
}

const BENCH = { length: 3.5, depth: 1.4, height: 0.95 };

function milkBench(): Shape[] {
  const { length: l, depth: d, height: h } = BENCH,
    post = (x: number, y: number) =>
      box(x - 0.08, y - 0.08, 0, 0.16, 0.16, h - 0.06, TIMBER, 'platformWood');
  return [
    ...[-l / 2 + 0.15, 0, l / 2 - 0.15].flatMap((x) => [
      post(x, -d / 2 + 0.15),
      post(x, d / 2 - 0.15),
    ]),
    ...[-d / 2 + 0.15, d / 2 - 0.15].map((y) =>
      box(-l / 2, y - 0.06, h - 0.2, l, 0.12, 0.14, TIMBER, 'platformWood'),
    ),
    ...Array.from({ length: 5 }, (_, i) =>
      box(
        -l / 2,
        -d / 2 + (i * d) / 5 + 0.01,
        h - 0.06,
        l,
        d / 5 - 0.02,
        0.06,
        0x8a7052,
        'platformWood',
      ),
    ),
  ];
}

function churn(x: number, y: number, z: number): Shape[] {
  const at = (h: number) => point(x, y, z + h);
  return [
    tube(at(0), at(0.5), 0.17, 0xb8bbb5),
    tube(at(0.5), at(0.58), 0.13, 0xb8bbb5),
    tube(at(0.58), at(0.68), 0.1, 0xb8bbb5),
    tube(at(0.68), at(0.72), 0.12, 0x9a9e98),
    tube(at(0.36), at(0.38), 0.175, 0x9a9e98),
  ];
}

export function milkStandParts(): Part[] {
  const top = BENCH.height;
  return [
    { id: 'house', origin: point(), shapes: [] },
    {
      id: 'house:milk-stand',
      parent: 'house',
      origin: point(),
      anchors: { deck: point(0, 0, top) },
      shapes: [
        ...milkBench(),
        ...[-1.2, -0.8, -0.4, 0.4].flatMap((x, i) =>
          churn(x, i % 2 ? 0.25 : -0.2, top),
        ),
        ...churn(1.3, 0.35, 0),
      ],
    },
  ];
}
