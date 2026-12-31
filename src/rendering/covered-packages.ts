import { box, tube } from './platform-primitives';
import { point } from './modular/assembly';
import { freightCrate, CRATE_SIZES } from './luggage-crate';
import { expressParcel } from './cargo-parcel';

function openBarrel(x: number, y: number, z: number) {
  const p = (h: number) => point(x, y, z + h);
  return [
    tube(p(0), p(0.74), 0.257, 0x926742, 'platformWood'),
    tube(p(0.14), p(0.61), 0.28, 0xac7a48, 'platformWood'),
    ...[0.04, 0.14, 0.57, 0.7].map((h) =>
      tube(
        p(h),
        p(h + 0.04),
        h < 0.1 || h > 0.65 ? 0.264 : 0.285,
        0x464944,
        'platformIron',
      ),
    ),
    tube(p(0.74), p(0.745), 0.232, 0x302318),
  ];
}

export function openCrate(x: number, y: number, z: number) {
  const wood = (
    a: number,
    b: number,
    c: number,
    w: number,
    d: number,
    h: number,
  ) => box(x + a, y + b, z + c, w, d, h, 0xb28b59, 'cargoWood');
  return [
    wood(0, 0, 0, 0.73, 0.58, 0.04),
    ...[0, 0.67].map((a) => wood(a, 0.04, 0.04, 0.06, 0.5, 0.43)),
    ...[0, 0.54].flatMap((b) =>
      [0.04, 0.2, 0.36].map((h) => wood(0, b, h, 0.73, 0.04, 0.11)),
    ),
  ];
}

function sheets(y: number) {
  return Array.from({ length: 6 }, (_, i) =>
    sheetBundle(y, 1.32 + i * 0.24),
  ).flat();
}
export function sheetBundle(y: number, z: number) {
  return [
    ...[-0.55, 0.47].map((x) =>
      box(x, y - 0.31, z, 0.08, 0.62, 0.08, 0x91663f, 'cargoWood'),
    ),
    ...[0, 1, 2, 3].map((j) =>
      box(
        -0.73,
        y - 0.33,
        z + 0.08 + 0.04 * j,
        1.46,
        0.66,
        0.04,
        j % 2 ? 0xbfcccc : 0x85969d,
      ),
    ),
    ...[-0.42, 0.37].map((x) => strap(x, y, z)),
  ];
}

function tins(y: number) {
  return [-0.87, 0.02].flatMap((x) => [
    ...[1.32, 1.94].flatMap((z) => [
      ...freightCrate(x, y - 0.31, z, CRATE_SIZES.medium),
      ...[-0.315, 0.315].map((d) =>
        box(x + 0.28, y + d, z + 0.19, 0.29, 0.008, 0.21, 0xa33623),
      ),
    ]),
    ...[0.19, 0.425, 0.66].flatMap((a) => {
      const p = (z: number) => point(x + a, y, z);
      return [
        tube(p(2.56), p(2.84), 0.106, 0xc7c8b7),
        tube(p(2.59), p(2.8), 0.109, 0xad3725),
      ];
    }),
  ]);
}

export type PackageKind =
  'barrels' | 'returns' | 'tinplate' | 'cans' | 'express';
export function packages(kind: PackageKind, y: number) {
  switch (kind) {
    case 'barrels':
      return [-0.9, -0.3, 0.3, 0.9].flatMap((x) => [
        ...openBarrel(x, y, 1.32),
        ...openBarrel(x, y, 2.065),
      ]);
    case 'returns':
      return [-1.12, -0.365, 0.39].flatMap((x) =>
        [1.32, 1.79, 2.26].map((z) => openCrate(x, y - 0.29, z)).flat(),
      );
    case 'tinplate':
      return sheets(y);
    case 'cans':
      return tins(y);
    case 'express':
      return [-0.99, -0.325, 0.34].flatMap((x) =>
        [1.32, 1.74, 2.16, 2.58].flatMap((z) => expressParcel(x, y - 0.26, z)),
      );
  }
}

function strap(x: number, y: number, z: number) {
  return box(
    x,
    y - 0.335,
    z + 0.077,
    0.05,
    0.67,
    0.166,
    0x333834,
    'platformIron',
  );
}
