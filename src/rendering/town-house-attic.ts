import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { surface } from './platform-primitives';
import { townWall } from './town-house-walls';
import {
  townBays,
  townHeight,
  townStreetPaint,
  TOWN_PALETTES,
  type TownOptions,
} from './town-house-layout';
export function townAttic(options: TownOptions): Part[] {
  const o = townStreetPaint(options);
  if (o.roofDetail === 'none') return [];
  return o.roofDetail === 'five'
    ? townBays(o).flatMap((x, i) => atticUnit(o, String(i), x, 1.15, 1.45))
    : atticUnit(o, 'central', o.form === 'corner' ? -1.2 : 0, 3.8, 2.65);
}
function atticUnit(
  o: TownOptions,
  id: string,
  x: number,
  width: number,
  height: number,
): Part[] {
  const parent = 'town:attic:' + id,
    central = width > 2;
  const front = townWall(
    'front',
    width,
    height,
    atticHoles(central),
    { ...o, decor: 'plain' },
    parent,
  );
  return [
    atticRoot(o, parent, x, height, central),
    ...front,
    {
      id: parent + ':roof',
      parent,
      origin: point(),
      shapes: atticRoof(o, width, height),
    },
    ...scrollPart(o, parent),
  ];
}
function atticRoof(o: TownOptions, width: number, h: number): Part['shapes'] {
  const w = width / 2 + 0.12,
    depth = width > 2 ? 2.7 : 1.4,
    peak = h + (width > 2 ? 0.7 : 0.4),
    c = TOWN_PALETTES[o.palette].wall;
  return [
    ...[-1, 1].flatMap((s) => atticSlope(s, w, depth, h, peak, c)),
    surface(
      [
        point(-width / 2, 0.01, h),
        point(width / 2, 0.01, h),
        point(0, 0.01, peak - 0.04),
      ],
      c,
      'townPlaster',
    ),
  ];
}
function atticSlope(
  s: number,
  w: number,
  d: number,
  h: number,
  peak: number,
  c: number,
): Part['shapes'] {
  return [
    surface(
      [
        point(s * w, 0.15, h),
        point(s * w, -d, h),
        point(0, -d, peak),
        point(0, 0.15, peak),
      ],
      0x687373,
      'stationSlate',
    ),
    surface(
      [
        point(s * (w - 0.12), 0, 0),
        point(s * (w - 0.12), -d, h - 0.05),
        point(s * (w - 0.12), 0, h),
      ],
      c,
      'townPlaster',
    ),
  ];
}
function atticHoles(central: boolean) {
  return (central ? [-0.85, 0.85] : [0]).map((x) => ({
    x,
    z: central ? 0.55 : 0.25,
    width: central ? 1.02 : 0.75,
    height: central ? 1.45 : 0.95,
  }));
}
function scrollPart(o: TownOptions, parent: string): Part[] {
  return o.roofDetail === 'scroll'
    ? [
        {
          id: parent + ':scroll',
          parent,
          origin: point(),
          shapes: scrollGable(o),
        },
      ]
    : [];
}
const SCROLL = [
  [-2.15, 2.4],
  [-1.85, 2.45],
  [-1.6, 2.75],
  [-1.5, 3.2],
  [-1.35, 3.1],
  [-1.1, 3.15],
  [-1, 3.65],
  [-0.65, 4],
  [0, 4.2],
  [0.65, 4],
  [1, 3.65],
  [1.1, 3.15],
  [1.35, 3.1],
  [1.5, 3.2],
  [1.6, 2.75],
  [1.85, 2.45],
  [2.15, 2.4],
];
function scrollGable(o: TownOptions): Part['shapes'] {
  const c = TOWN_PALETTES[o.palette],
    outline = SCROLL.map(([x, z]) => point(x, 0.17, z));
  return [
    surface(outline, c.wall, 'townPlaster'),
    ...outline.slice(1).map((b, i) => {
      const a = outline[i];
      return surface(
        [
          a,
          b,
          point(b.x * 0.96, 0.19, b.z - 0.09),
          point(a.x * 0.96, 0.19, a.z - 0.09),
        ],
        c.trim,
        'platformStone',
      );
    }),
    ...oculus(),
  ];
}
function oculus(): Part['shapes'] {
  const ring = (radius: number, i: number) =>
    point(
      Math.cos((i * Math.PI) / 6) * radius,
      0.195,
      3.35 + Math.sin((i * Math.PI) / 6) * radius,
    );
  return [
    surface(
      Array.from({ length: 12 }, (_, i) => ring(0.17, i)),
      0x627774,
    ),
    ...Array.from({ length: 12 }, (_, i) =>
      surface(
        [ring(0.17, i), ring(0.17, i + 1), ring(0.24, i + 1), ring(0.24, i)],
        0xdfd5bd,
        'platformStone',
      ),
    ),
  ];
}

function atticRoot(
  o: TownOptions,
  parent: string,
  x: number,
  height: number,
  central: boolean,
): Part {
  return {
    id: parent,
    parent: 'town',
    origin: point(x, 4.25, townHeight(o) + (central ? 0 : 0.75)),
    shapes: [],
    anchors: { crest: point(0, 0, height + 0.65) },
  };
}
