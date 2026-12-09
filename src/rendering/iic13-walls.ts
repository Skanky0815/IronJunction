import { g10EndWall } from './g10-end-walls';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { iic13Adopt, iic13Part as part } from './iic13-spec';

const END = 5.03;
const UPRIGHTS = [-5.04, -4, -3, -1.95, -0.95, 0.95, 1.95, 3, 4, 5.04];
const VENTS = [-4.52, -2.47, 2.47, 4.52];
export function iic13Walls() {
  return iic13Adopt([
    part('floor', [
      box(-END, -1.35, 1.2, END * 2, 2.7, 0.12, 0x756048, 'timber'),
    ]),
    ...[-1, 1].map((side) => part('side:' + side, sideWall(side))),
    ...[-1, 1].map((end) =>
      part(
        'wall-end:' + end,
        g10EndWall(end, end > 0),
        point(end * (END - 4.03)),
      ),
    ),
    ...[-1, 1].map((side) => part('grab-handles:' + side, handles(side))),
  ]);
}
function sideWall(side: number) {
  const y = side * 1.37 - 0.045;
  return [
    ...[-END, 0.93].map((x) =>
      box(x, side * 1.33 - 0.035, 1.31, 4.1, 0.07, 2.03, 0x694331, 'wagonWood'),
    ),
    ...Array.from({ length: 12 }, (_, i) =>
      [-END, 0.93].map((x) =>
        box(x, y, 1.32 + i * 0.162, 4.1, 0.09, 0.15, 0x925745, 'wagonWood'),
      ),
    ).flat(),
    box(-0.93, y, 3.17, 1.86, 0.09, 0.15, 0x925745, 'wagonWood'),
    ...UPRIGHTS.flatMap((x) => upright(x, side)),
    ...[1.23, 3.29].map((z) =>
      box(-END - 0.06, y - 0.017, z, END * 2 + 0.12, 0.125, 0.07, 0x3b3e33),
    ),
    ...VENTS.flatMap((x) => vent(x, side)),
  ];
}
function upright(x: number, side: number) {
  const y = side * 1.435;
  return [
    box(x - 0.034, y - 0.024, 1.24, 0.068, 0.048, 2.09, 0x42483a),
    ...Array.from({ length: 6 }, (_, i) =>
      box(
        x - 0.015,
        y + side * 0.024 - 0.011,
        1.36 + i * 0.36,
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
    box(x - 0.36, y - 0.015, 2.65, 0.72, 0.03, 0.46, 0x292d25),
    ...Array.from({ length: 5 }, (_, i) =>
      box(
        x - 0.34,
        y + side * 0.028 - 0.025,
        2.69 + i * 0.077,
        0.68,
        0.05,
        0.038,
        0x85513f,
        'wagonWood',
      ),
    ),
  ];
}
function handles(side: number) {
  return [-1, 1].flatMap((end) => {
    const x = end * 4.82,
      y = side * 1.5;
    return [
      tube(point(x, y, 1.45), point(x, y, 2.35), 0.016, 0x343d33),
      ...[1.45, 2.35].map((z) =>
        tube(point(x, side * 1.46, z), point(x, y, z), 0.014, 0x343d33),
      ),
    ];
  });
}
