import { g10EndWall } from './g10-end-walls';
import { box } from './platform-primitives';
import { wagonPart } from './goods-wagon-primitives';

export function g10Walls(cab: boolean) {
  return [
    wagonPart('floor', [
      box(-4.03, -1.35, 1.2, 8.06, 2.7, 0.12, 0x756048, 'timber'),
    ]),
    ...[-1, 1].map((side) => wagonPart(`side:${side}`, sideWall(side))),
    ...[-1, 1].map((end) => wagonPart(`wall-end:${end}`, g10EndWall(end, cab))),
  ];
}
function sideWall(side: number) {
  const y = side * 1.37 - 0.045;
  return [
    ...[-4.03, 0.93].map((x) =>
      box(x, side * 1.33 - 0.035, 1.31, 3.1, 0.07, 2.03, 0x694331, 'wagonWood'),
    ),
    ...Array.from({ length: 12 }, (_, i) => {
      const z = 1.32 + i * 0.162;
      return [
        box(-4.03, y, z, 3.1, 0.09, 0.15, 0x925745, 'wagonWood'),
        box(0.93, y, z, 3.1, 0.09, 0.15, 0x925745, 'wagonWood'),
      ];
    }).flat(),
    box(-0.93, y, 3.17, 1.86, 0.09, 0.15, 0x925745, 'wagonWood'),
    ...[-4.04, -3.05, -1.85, -0.95, 0.95, 1.85, 3.05, 4.04].flatMap((x) =>
      upright(x, side),
    ),
    ...[1.23, 3.29].map((z) =>
      box(-4.09, y - 0.017, z, 8.18, 0.125, 0.07, 0x3b3e33),
    ),
    ...[-2.45, 2.45].flatMap((x) => vent(x, side)),
  ];
}
function upright(x: number, side: number) {
  const y = side * 1.435;
  return [
    box(x - 0.034, y - 0.024, 1.24, 0.068, 0.048, 2.09, 0x42483a),
    ...Array.from({ length: 8 }, (_, i) =>
      box(
        x - 0.015,
        y + side * 0.024 - 0.011,
        1.34 + i * 0.26,
        0.03,
        0.022,
        0.03,
        0x626350,
      ),
    ),
  ];
}
function vent(x: number, side: number) {
  const y = side * 1.43;
  return [
    box(x - 0.38, y - 0.015, 2.65, 0.76, 0.03, 0.46, 0x292d25),
    ...Array.from({ length: 5 }, (_, i) =>
      box(
        x - 0.36,
        y + side * 0.028 - 0.025,
        2.69 + i * 0.077,
        0.72,
        0.05,
        0.038,
        0x85513f,
        'wagonWood',
      ),
    ),
  ];
}
