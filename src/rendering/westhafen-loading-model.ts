import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import {
  endWindows,
  warehouseFace,
  dockSteps,
  roofDetails,
} from './westhafen-facade';
import { box, surface, tube } from './platform-primitives';
import { freightCrate } from './luggage-crate';

const BRICK = 0xa26851;
const STONE = 0xa49884;
const SLATE = 0x5c6366;
const TIMBER = 0x705344;
const IRON = 0x484c46;

type Shapes = Part['shapes'];
const part = (id: string, shapes: Shapes): Part => ({
  id: `westhafen:${id}`,
  origin: point(),
  shapes,
});

function gable(length: number, half: number, eave: number, rise: number) {
  const x = length / 2;
  const ridge = eave + rise;
  return [
    ...[-1, 1].map((side) =>
      surface(
        [
          point(-x - 0.45, 0, ridge),
          point(x + 0.45, 0, ridge),
          point(x + 0.45, side * (half + 0.5), eave),
          point(-x - 0.45, side * (half + 0.5), eave),
        ],
        SLATE,
        'stationSlate',
      ),
    ),
    ...[-x, x].map((end) =>
      surface(
        [point(end, -half, eave), point(end, 0, ridge), point(end, half, eave)],
        BRICK,
        'brick',
      ),
    ),
  ];
}

function warehouseCanopy(length: number) {
  const x = length / 2;
  return surface(
    [
      point(-x, -6.12, 4.65),
      point(x, -6.12, 4.65),
      point(x, -8.45, 4),
      point(-x, -8.45, 4),
    ],
    SLATE,
    'stationSlate',
  );
}

function canopySupports(length: number) {
  return Array.from({ length: Math.floor(length / 6) + 1 }, (_, i) => {
    const x = i * 6 - Math.floor(length / 6) * 3;
    return [
      tube(
        point(x, -8.25, 3.15),
        point(x, -7.16, 4.32),
        0.086,
        TIMBER,
        'timber',
      ),
      box(x - 0.08, -8.34, 0.78, 0.16, 0.16, 3.27, TIMBER, 'timber'),
      box(x - 0.13, -8.39, 0.78, 0.26, 0.26, 0.2, STONE, 'platformStone'),
    ];
  }).flat();
}

function warehouseWalls(length: number, h: number): Shapes {
  const x = length / 2;
  const corners = [point(-x, -6), point(x, -6), point(x, 6), point(-x, 6)];
  return corners.map((a, i) => {
    const b = corners[(i + 1) % corners.length];
    return surface(
      [
        point(a.x, a.y, 0.6),
        point(b.x, b.y, 0.6),
        point(b.x, b.y, h),
        point(a.x, a.y, h),
      ],
      BRICK,
      'brick',
    );
  });
}

function warehouseBody(length: number, h: number) {
  return part('warehouse', [
    ...warehouseWalls(length, h),
    box(
      -length / 2 - 0.09,
      -6.08,
      0,
      length + 0.18,
      12.16,
      0.79,
      STONE,
      'platformStone',
    ),
    ...gable(length, 6, h, 2),
    ...roofDetails(length, h),
    ...(length > 100 ? roofLanterns(h) : []),
  ]);
}

export function westhafenWarehouseParts(
  tall = false,
  length = tall ? 40 : 52,
): Part[] {
  const h = tall ? 10.6 : 7.3;
  return [
    warehouseBody(length, h),
    ...endWindows(length, tall),
    part('warehouse-loading-side', [
      box(-length / 2, -8.45, 0, length, 2.36, 0.78, STONE, 'platformStone'),
      warehouseCanopy(length),
      box(-length / 2, -8.45, 3.88, length, 0.21, 0.18, IRON, 'platformIron'),
      ...(length > 100
        ? [-165, -117, -69, -21, 21, 69, 117, 165]
        : [-9, 9]
      ).flatMap((x) => dockSteps(x, -8.45)),
      ...canopySupports(length),
      ...[-1, 1].flatMap((side) => warehouseFace(length, side, tall)),
    ]),
  ];
}

function shelterSupports(length: number) {
  const spans = Math.ceil((length - 1) / 6);
  return Array.from({ length: spans + 1 }, (_, i) => {
    const x = (i / spans - 0.5) * (length - 1);
    return [-2.65, 2.65].flatMap((y) => [
      box(x - 0.12, y - 0.12, 0.8, 0.24, 0.24, 0.25, STONE, 'platformStone'),
      box(x - 0.075, y - 0.075, 1.05, 0.15, 0.15, 2.61, IRON, 'platformIron'),
    ]);
  }).flat();
}

export function westhafenShelterParts(length = 43): Part[] {
  return [
    part('loading-platform', [
      box(
        -length / 2 - 0.4,
        -3.2,
        0,
        length + 0.8,
        6.4,
        0.8,
        STONE,
        'platformStone',
      ),
      ...shelterSupports(length),
      ...(length > 100 ? [-144, -96, -48, 0, 48, 96, 144] : [0]).flatMap((x) =>
        dockSteps(x, -3.2),
      ),
    ]),
    part('loading-roof', gable(length, 3, 3.66, 0.83).slice(0, 2)),
  ];
}

export function westhafenCargoParts(): Part[] {
  return [
    part('crates', [
      ...freightCrate(0, 0, 0, { width: 0.85, depth: 0.68, height: 0.76 }),
      ...freightCrate(0.95, 0.18, 0, {
        width: 0.72,
        depth: 0.62,
        height: 0.62,
      }),
      ...freightCrate(0.06, 0.08, 0.76, {
        width: 0.54,
        depth: 0.46,
        height: 0.48,
      }),
    ]),
  ];
}

function roofLanterns(h: number): Shapes {
  return [-150, -100, -50, 0, 50, 100, 150].flatMap((x) => [
    box(x - 12, -1.45, h + 1.5, 24, 2.9, 1.58, BRICK, 'brick'),
    ...[-1, 1].flatMap((side) => [
      ...lanternWindows(x, side, h),
      surface(
        [
          point(x - 12.25, 0, h + 3.68),
          point(x + 12.25, 0, h + 3.68),
          point(x + 12.25, side * 1.7, h + 3.06),
          point(x - 12.25, side * 1.7, h + 3.06),
        ],
        SLATE,
        'stationSlate',
      ),
    ]),
    ...[-12, 12].map((dx) =>
      surface(
        [
          point(x + dx, -1.45, h + 3.07),
          point(x + dx, 0, h + 3.68),
          point(x + dx, 1.45, h + 3.07),
        ],
        BRICK,
        'brick',
      ),
    ),
  ]);
}

function lanternWindows(x: number, side: number, h: number) {
  return [
    box(
      x - 11.82,
      side * 1.45 - 0.045,
      h + 2.03,
      23.64,
      0.09,
      0.83,
      0x394244,
      'windowGlass',
    ),
    ...Array.from({ length: 11 }, (_, i) =>
      box(
        x - 10.06 + i * 2,
        side * 1.45 - 0.09,
        h + 2,
        0.12,
        0.18,
        0.94,
        TIMBER,
        'timber',
      ),
    ),
  ];
}
