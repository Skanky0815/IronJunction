import { T3_COAL_INLET } from '../shared/t3-geometry';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T3 } from './t3-spec';

export function t3CoalBox(side: number) {
  const y = side * 0.92;
  return [
    box(-1.81, y - 0.29, 1.39, 1.94, 0.58, 0.045, T3.green),
    ...[-1, 1].map((edge) =>
      box(
        -1.81,
        y + edge * 0.2675 - 0.0225,
        1.435,
        1.94,
        0.045,
        0.835,
        T3.green,
      ),
    ),
    ...[-1.81, 0.085].map((x) =>
      box(x, y - 0.29, 1.435, 0.045, 0.58, 0.835, T3.green),
    ),
    ...rim(y),
    ...neck(y),
    ...rivets(y, side),
  ];
}

function neck(y: number) {
  return [
    tube(point(0.37, y, 1.41), point(0.37, y, 1.55), 0.145, T3.black),
    tube(point(0.37, y, 1.55), point(0.37, y, 1.575), 0.17, T3.green),
    tube(point(0.37, y, 1.576), point(0.37, y, 1.579), 0.13, 0x151d17),
  ];
}
function rivets(y: number, side: number) {
  return [
    ...[-1.73, 0.04].flatMap((x) =>
      [1.47, 2.15].map((z) =>
        tube(
          point(x, y + side * 0.296, z),
          point(x, y + side * 0.312, z),
          0.014,
          T3.greenLight,
        ),
      ),
    ),
  ];
}

function rim(y: number) {
  return [
    ...[-1, 1].map((edge) =>
      box(
        -1.83,
        y + edge * 0.2875 - 0.0225,
        2.27,
        1.98,
        0.045,
        0.035,
        T3.black,
      ),
    ),
    ...[-1.83, 0.105].map((x) =>
      box(x, y - 0.31, 2.27, 0.045, 0.62, 0.035, T3.black),
    ),
  ];
}

export function t3CoalPosition(side: number) {
  return point(T3_COAL_INLET.x, side * T3_COAL_INLET.y, T3_COAL_INLET.z);
}
