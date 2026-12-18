import { point, type Part } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { freightCrate, CRATE_SIZES } from './luggage-crate';

const trim = 0xb9a689;
const steel = 0x383c37;
const wood = 0x714e37;
const brick = 0x884735;
type Shapes = Part['shapes'];

function windowBay(x: number, y: number, z: number): Shapes {
  const s = Math.sign(y);
  const at = (u: number, h: number) => point(x + u, y + s * 0.05, z + h);
  return [
    surface(
      [
        at(-1.17, 0),
        at(1.17, 0),
        at(1.17, 1.42),
        at(0.7, 1.6),
        at(0, 1.66),
        at(-0.7, 1.6),
        at(-1.17, 1.42),
      ],
      0x394244,
      'windowGlass',
    ),
    box(x - 1.32, y - 0.18, z - 0.12, 2.64, 0.36, 0.13, trim, 'platformStone'),
    box(x - 0.055, y - 0.09, z, 0.11, 0.18, 1.66, steel, 'platformIron'),
    box(x - 1.17, y - 0.1, z + 0.97, 2.34, 0.2, 0.08, steel, 'platformIron'),
  ];
}

function door(x: number, open: boolean): Shapes {
  const leaf = (a: number) => [
    box(a, -6.18, 0.8, 1.45, 0.16, 2.9, wood, 'platformWeatheredWood'),
    tube(
      point(a + 0.08, -6.19, 0.97),
      point(a + 1.37, -6.19, 3.54),
      0.065,
      0x513b2b,
      'timber',
    ),
  ];
  return [
    box(x - 1.44, -6.04, 0.79, 2.88, 0.05, 2.95, 0x241e1a),
    ...leaf(x - (open ? 2.75 : 1.47)),
    ...leaf(x + (open ? 1.3 : 0.02)),
    box(x - 2.8, -6.21, 3.76, 5.6, 0.19, 0.12, steel, 'platformIron'),
    ...(open ? freightCrate(x - 0.34, -7.12, 0.78, CRATE_SIZES.large) : []),
  ];
}

export function warehouseFace(
  length: number,
  side: number,
  tall: boolean,
): Shapes {
  const count = Math.floor(length / 6);
  const y = side * 6;
  return Array.from({ length: count }, (_, i) => {
    const x = (i - (count - 1) / 2) * 6;
    return [
      box(
        x - 3.18,
        y - 0.26,
        0.79,
        0.36,
        0.52,
        tall ? 9.8 : 6.48,
        brick,
        'brick',
      ),
      ...windowBay(x, y, 4.94),
      ...(tall ? windowBay(x, y, 8.06) : []),
      ...(side < 0 ? door(x, i % 3 === 1) : windowBay(x, y, 1.8)),
    ];
  }).flat();
}

export function dockSteps(x: number, y: number): Shapes {
  return Array.from({ length: 4 }, (_, i) =>
    box(
      x - 1.2,
      y - 0.34 * (i + 1),
      0,
      2.4,
      0.341,
      0.63 - i * 0.15,
      0x958975,
      'platformStone',
    ),
  );
}

export function roofDetails(length: number, h: number): Shapes {
  const end = length / 2;
  const stacks =
    length > 100
      ? [-175, -125, -75, -25, 25, 75, 125, 175]
      : [-end + 4, end - 4];
  return [
    box(
      -end - 0.5,
      -0.16,
      h + 1.98,
      length + 1,
      0.32,
      0.14,
      steel,
      'platformIron',
    ),
    ...gableTrim(end, h),
    ...stacks.flatMap((x) => [
      box(x, 0.65, h + 1.48, 0.88, 0.88, 2.22, brick, 'brick'),
      box(x - 0.1, 0.55, h + 3.68, 1.08, 1.08, 0.24, 0x633f32, 'brick'),
      box(x + 0.1, 0.75, h + 3.93, 0.68, 0.68, 0.03, steel),
    ]),
  ];
}

function gableTrim(end: number, h: number) {
  const length = 2 * end;
  return [-1, 1].flatMap((s) => [
    box(
      -end,
      s * 6 - 0.24,
      h - 0.36,
      length,
      0.48,
      0.22,
      trim,
      'platformStone',
    ),
    box(s * end - 0.23, -6.22, h - 0.08, 0.46, 12.44, 0.46, brick, 'brick'),
    box(s * end - 0.23, -0.67, h + 0.28, 0.46, 1.34, 2.23, brick, 'brick'),
    box(
      s * end - 0.31,
      -0.76,
      h + 2.51,
      0.62,
      1.52,
      0.18,
      trim,
      'platformStone',
    ),
  ]);
}

export function endWindows(length: number, tall: boolean): Part[] {
  return [-1, 1].map((side) => ({
    id: 'westhafen:gable:' + side,
    origin: point(side * (length / 2 - 6), 0),
    yaw: (-side * Math.PI) / 2,
    shapes: [-3.1, 0, 3.1].flatMap((x) =>
      [1.65, 4.94, ...(tall ? [8.06] : [])].flatMap((z) => windowBay(x, 6, z)),
    ),
  }));
}
