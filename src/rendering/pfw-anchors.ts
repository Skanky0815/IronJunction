import { point, type Vec3 } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { WAGON_END_STEP } from './goods-wagon-steps';
import { PFW_BOARD } from './pfw-frame';
import { PFW as G, pfwAxleX, pfwFrameEnd, pfwPart } from './pfw-spec';

export function pfwAnchors(): Record<string, Vec3> {
  return Object.fromEntries([
    ['cargo', point(0, 0, G.floor)],
    ['axle:0', point(pfwAxleX(0), 0, 0.5)],
    ...[-1, 1].map((side) => [
      'wheel:0:' + side,
      point(pfwAxleX(0), side * 0.75),
    ]),
    ...[-1, 1].flatMap((side) => [
      ['door:' + side, point(2.5, side * 1.48, G.floor)],
    ]),
    ...[-1, 1].flatMap(endAnchors),
  ]);
}
function endAnchors(end: number): [string, Vec3][] {
  const x = pfwFrameEnd(end);
  return [
    ['coupling:' + end, point(x + end * 0.45, 0, 1.04)],
    ['couplingTrigger:' + end, point((end * G.length) / 2, 0, 1.04)],
    ['tail:round:' + end, point(x + end * 0.53, -end * 0.875, 1.1)],
    [
      'shunter:' + end,
      point(
        x - end * 0.55,
        end * PFW_BOARD.y,
        WAGON_END_STEP.z + WAGON_END_STEP.thickness,
      ),
    ],
    ['load:' + end, point(end * 3.6, 0, G.floor)],
    ['axle:' + end, point(pfwAxleX(end), 0, 0.5)],
    ...[-1, 1].flatMap((side): [string, Vec3][] => [
      ['wheel:' + end + ':' + side, point(pfwAxleX(end), side * 0.75)],
      [
        'buffer:' + end + ':' + side,
        point((end * G.length) / 2, side * 0.875, 1.04),
      ],
      ['tail:' + end + ':' + side, tailLamp(end, side)],
    ]),
  ];
}

const tailLamp = (end: number, side: number) =>
  point(end > 0 ? G.bodyFront + 0.08 : G.bodyRear - 0.08, side * 1.3, 3.1);
export function pfwLampSockets() {
  return [-1, 1].flatMap((end) =>
    [-1, 1].map((side) => {
      const p = tailLamp(end, side);
      return pfwPart(`socket:${end}:${side}`, [
        box(p.x - 0.05, p.y - 0.055, p.z - 0.28, 0.1, 0.11, 0.14, 0x414a3b),
        tube(point(p.x, p.y, p.z - 0.18), p, 0.032, 0x5d6655),
        box(p.x - 0.035, p.y - 0.045, p.z - 0.025, 0.07, 0.09, 0.025, 0x333e32),
      ]);
    }),
  );
}
