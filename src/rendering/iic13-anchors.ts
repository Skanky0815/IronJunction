import { point, type Vec3 } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { WAGON_END_STEP } from './goods-wagon-steps';
import { IIC13_BOARD } from './iic13-frame';
import {
  IIC13 as G,
  IIC13_SHIFT,
  iic13AxleX,
  iic13FrameEnd,
  iic13Part,
} from './iic13-spec';

export function iic13Anchors(): Record<string, Vec3> {
  return Object.fromEntries([
    ['cargo', point(-IIC13_SHIFT, 0, G.floor)],
    ['axle:0', point(iic13AxleX(0), 0, 0.5)],
    ...[-1, 1].map((side) => [
      'wheel:0:' + side,
      point(iic13AxleX(0), side * 0.75),
    ]),
    ...[-1, 1].flatMap((side) => [
      ['door:' + side, point(-IIC13_SHIFT, side * 1.48, G.floor)],
    ]),
    ...[-1, 1].flatMap(endAnchors),
  ]);
}
function endAnchors(end: number): [string, Vec3][] {
  const x = iic13FrameEnd(end);
  return [
    ['coupling:' + end, point(x + end * 0.45, 0, 1.04)],
    ['couplingTrigger:' + end, point((end * G.length) / 2, 0, 1.04)],
    ['tail:round:' + end, point(x + end * 0.53, -end * 0.875, 1.1)],
    [
      'shunter:' + end,
      point(
        x - end * 0.55,
        end * IIC13_BOARD.y,
        WAGON_END_STEP.z + WAGON_END_STEP.thickness,
      ),
    ],
    ['load:' + end, point(end * 4.2 - IIC13_SHIFT, 0, G.floor)],
    ['axle:' + end, point(iic13AxleX(end), 0, 0.5)],
    ...[-1, 1].flatMap((side): [string, Vec3][] => [
      ['wheel:' + end + ':' + side, point(iic13AxleX(end), side * 0.75)],
      [
        'buffer:' + end + ':' + side,
        point((end * G.length) / 2, side * 0.875, 1.04),
      ],
      ['tail:' + end + ':' + side, tailLamp(end, side)],
    ]),
  ];
}

const tailLamp = (end: number, side: number) =>
  point(end * 5.1 - IIC13_SHIFT, side * 1.46, 3.46);
export function iic13LampSockets() {
  return [-1, 1].flatMap((end) =>
    [-1, 1].map((side) => {
      const p = tailLamp(end, side);
      return iic13Part(`socket:${end}:${side}`, [
        box(p.x - 0.05, p.y - 0.055, p.z - 0.28, 0.1, 0.11, 0.14, 0x414a3b),
        tube(point(p.x, p.y, p.z - 0.18), p, 0.032, 0x5d6655),
        box(p.x - 0.035, p.y - 0.045, p.z - 0.025, 0.07, 0.09, 0.025, 0x333e32),
      ]);
    }),
  );
}
