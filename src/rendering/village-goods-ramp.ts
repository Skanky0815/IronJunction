import { shownShare } from './stock-levels';
import { parcel } from './cargo-parcel';
import { freightCrate } from './luggage-crate';
import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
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

const ROWS = [-1.1, 0.4, 1.9, 3.4];
const COLUMNS = 18;
const SPACING = 1.6;
const hash = (i: number) => {
  let n = Math.imul(i + 7, 0x45d9f3b);
  n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d);
  return ((n ^ (n >>> 13)) >>> 0) / 4294967296;
};

const crateHeight = (i: number) => 0.6 + hash(i + 3) * 0.4;
function crate(r: RampSpan, x: number, y: number, z: number, i: number) {
  const size = 0.8 + hash(i) * 0.5;
  return freightCrate(r.x0 + x - size / 2, y - size / 2, z, {
    width: size,
    depth: size,
    height: crateHeight(i),
  });
}

function sackRing(cx: number, y: number, z: number, scale: number) {
  return Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4;
    return point(
      cx + Math.cos(a) * 0.55 * scale,
      y + Math.sin(a) * 0.36 * scale,
      z,
    );
  });
}
const sackColors = {
  mixed: [0xc0ad87, 0xa48e6b, 0xbba581],
  potatoes: [0xae865b, 0x806044, 0x986f49],
  grain: [0xe3d5af, 0xb3a081, 0xd1c19e],
};

function sacks(
  r: RampSpan,
  x: number,
  y: number,
  kind: keyof typeof sackColors = 'mixed',
): Shape[] {
  const colors = sackColors[kind];
  return [0, 1].flatMap((k) => {
    const cx = r.x0 + x + k * 0.08,
      z = r.height + k * 0.34;
    const ring = (scale: number, h: number) => sackRing(cx, y, z + h, scale);
    const belly = ring(1, 0.16),
      top = ring(0.75, 0.34),
      bottom = ring(0.78, 0);
    return [
      ...(kind === 'grain' && k === 1
        ? grainTop(top)
        : [surface(top, colors[0])]),
      ...belly.flatMap((p, i) => {
        const j = (i + 1) % 8;
        return [
          surface([bottom[i], bottom[j], belly[j], p], colors[1]),
          surface([p, belly[j], top[j], top[i]], colors[2]),
        ];
      }),
    ];
  });
}

function grainTop(top: Vec3[]) {
  const edge = (a: number, b: number) =>
    point(
      top[a].x + (top[b].x - top[a].x) * 0.2,
      top[a].y + (top[b].y - top[a].y) * 0.2,
      top[a].z,
    );
  const a = edge(2, 1),
    b = edge(2, 3),
    c = edge(6, 5),
    d = edge(6, 7);
  const color = sackColors.grain[0];
  return [
    surface([top[0], top[1], a, d, top[7]], color),
    surface([a, top[2], b, c, top[6], d], 0x8c4033),
    surface([b, top[3], top[4], top[5], c], color),
  ];
}

function barrel(r: RampSpan, x: number, y: number): Shape[] {
  return [
    tube(
      point(r.x0 + x, y, r.height),
      point(r.x0 + x, y, r.height + 0.9),
      0.3,
      0x6b5038,
      'platformWood',
    ),
    ...[0.15, 0.7].map((dz) =>
      tube(
        point(r.x0 + x, y, r.height + dz),
        point(r.x0 + x, y, r.height + dz + 0.05),
        0.308,
        0x535147,
        'platformIron',
      ),
    ),
  ];
}

function cell(r: RampSpan, x: number, y: number, i: number): Shape[] {
  const kind = hash(i + 11);
  if (kind < 0.12)
    return [0, 0.42].flatMap((h) =>
      parcel(r.x0 + x - 0.325, y - 0.26, r.height + h),
    );
  if (kind < 0.2) return barrel(r, x, y);
  if (kind < 0.4) return sacks(r, x, y);
  return crate(r, x, y, r.height, i);
}

const cells = () =>
  Array.from({ length: COLUMNS }, (_, c) => c)
    .filter((c) => c % 6 !== 5)
    .flatMap((c) =>
      ROWS.map((y, k) => ({ x: 1 + c * SPACING, y, i: c * 4 + k })),
    );

export function rampStockItems(r: RampSpan): Shape[][] {
  const ground = cells().map(({ x, y, i }) => cell(r, x, y, i)),
    stacked = cells()
      .filter(({ i }) => hash(i + 11) >= 0.4 && hash(i + 23) < 0.45)
      .map(({ x, y, i }) => crate(r, x, y, r.height + crateHeight(i), i + 101));
  return [...ground, ...stacked];
}

export type RampLevels = { freight: number; potatoes: number; grain: number };

export function kleinwaldeRampStock(r: RampSpan, levels: RampLevels): Shape[] {
  const spots = cells();
  const section = spots.length / 3;
  const freight = shownShare(spots.slice(0, section), levels.freight);
  const potatoes = shownShare(
    spots.slice(section, 2 * section),
    levels.potatoes,
  );
  const grain = shownShare(spots.slice(2 * section), levels.grain);
  return [
    ...freight.flatMap(({ x, y, i }) =>
      i % 3 === 1 ? barrel(r, x, y) : crate(r, x, y, r.height, i),
    ),
    ...potatoes.flatMap(({ x, y }) => sacks(r, x, y, 'potatoes')),
    ...grain.flatMap(({ x, y }) => sacks(r, x, y, 'grain')),
  ];
}

export function freeRampShapes(r: RampSpan): Shape[] {
  return [
    box(
      r.x0,
      r.back,
      0,
      r.length,
      r.front - r.back,
      r.height,
      SAND,
      'trackSand',
    ),
    ...trackFace(r),
    ...roadFace(r),
    ...approach(r),
  ];
}
