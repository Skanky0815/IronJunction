import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';

type Shape = Part['shapes'][number];
export type RampSpan = {
  x0: number;
  length: number;
  back: number;
  front: number;
  height: number;
};

const SAND = 0xb5a185;
const PLANK = 0x827b6e;
const STEEL = 0x45473f;
const BRICK = 0xa2654b;
const MARK = 0xece8dc;
const POST_SPACING = 2.5;
const SLOPE = 6;

function hPost(x: number, y: number, height: number): Shape[] {
  return [
    ...[-0.075, 0.06].map((o) =>
      box(x - 0.07, y + o, 0, 0.14, 0.015, height, STEEL, 'platformIron'),
    ),
    box(x - 0.007, y - 0.06, 0, 0.014, 0.12, height, 0x41443e, 'platformIron'),
  ];
}

const plank = (r: RampSpan, z: number, depth: number, height: number) =>
  box(
    r.x0,
    r.front - 0.06,
    z,
    r.length,
    depth,
    height,
    PLANK,
    'platformWeatheredWood',
  );

function trackFace(r: RampSpan): Shape[] {
  const rows = Math.round((r.height - 0.05) / 0.135),
    posts = Math.round(r.length / POST_SPACING);
  return [
    ...Array.from({ length: rows }, (_, i) =>
      plank(r, 0.02 + i * 0.135, 0.12, 0.125),
    ),
    plank(r, r.height - 0.05, 0.14, 0.05),
    ...Array.from({ length: posts + 1 }, (_, i) =>
      hPost(r.x0 + i * POST_SPACING, r.front, r.height),
    ).flat(),
  ];
}

function roadFace(r: RampSpan): Shape[] {
  const marks = Math.floor(r.length / POST_SPACING);
  return [
    box(r.x0, r.back - 0.25, 0, r.length, 0.25, r.height, BRICK, 'hutBrick'),
    box(
      r.x0,
      r.back - 0.3,
      r.height - 0.08,
      r.length,
      0.32,
      0.1,
      0x8f8b82,
      'platformStone',
    ),
    ...Array.from({ length: marks }, (_, i) =>
      box(
        r.x0 + (i + 0.5) * POST_SPACING - 0.15,
        r.back - 0.32,
        r.height - 0.34,
        0.3,
        0.02,
        0.18,
        MARK,
      ),
    ),
  ];
}

function approach(r: RampSpan): Shape[] {
  const x1 = r.x0 + r.length,
    x2 = x1 + SLOPE,
    side = (y: number) =>
      surface(
        [point(x1, y, 0), point(x2, y, 0), point(x1, y, r.height)],
        BRICK,
        'hutBrick',
      );
  return [
    surface(
      [
        point(x1, r.back, r.height),
        point(x2, r.back, 0.02),
        point(x2, r.front, 0.02),
        point(x1, r.front, r.height),
      ],
      SAND,
      'trackSand',
    ),
    side(r.back - 0.01),
    side(r.front + 0.01),
  ];
}

const CRATES: [number, number, number, number][] = [
  [3, 0.2, 1.2, 0.9],
  [4.4, 0.4, 0.9, 0.7],
  [3.6, 1.6, 1, 0.8],
  [11, -0.6, 1.4, 1],
  [12.6, -0.4, 1, 0.8],
  [11.7, 0.9, 0.8, 0.6],
  [21.5, 0.6, 1.2, 0.9],
];

function crate(r: RampSpan, [x, y, size, h]: number[]): Shape[] {
  const x0 = r.x0 + x - size / 2,
    y0 = y - size / 2,
    z = r.height;
  return [
    box(x0, y0, z, size, size, h, 0x8a6a44, 'platformWood'),
    ...[0.12, h - 0.2].map((dz) =>
      box(
        x0 - 0.02,
        y0 - 0.02,
        z + dz,
        size + 0.04,
        size + 0.04,
        0.08,
        0x6b5038,
        'platformWood',
      ),
    ),
  ];
}

function barrels(r: RampSpan): Shape[] {
  return [
    [7.5, 1.4],
    [8.2, 1.9],
    [7.7, 2.3],
  ].map(([x, y]) =>
    tube(
      point(r.x0 + x, y, r.height),
      point(r.x0 + x, y, r.height + 0.9),
      0.3,
      0x6b5038,
      'platformWood',
    ),
  );
}

export function freeRampShapes(r: RampSpan): Shape[] {
  return [
    box(
      r.x0,
      r.back,
      0,
      r.length,
      r.front - r.back,
      r.height - 0.02,
      SAND,
      'trackSand',
    ),
    ...trackFace(r),
    ...roadFace(r),
    ...approach(r),
    ...CRATES.flatMap((c) => crate(r, c)),
    ...barrels(r),
  ];
}
