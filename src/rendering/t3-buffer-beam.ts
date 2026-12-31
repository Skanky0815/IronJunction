import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { wagonCoupling } from './goods-wagon-coupling';
import { T3, t3Part } from './t3-spec';

export function t3BufferBeam(end: number, inset = 0) {
  return t3Part(
    `buffer-beam:${end}`,
    [
      box(-0.08, -1.27, 0.9, 0.16, 2.54, 0.28, T3.red),
      ...[-1, 1].flatMap((side) => buffer(end, side, inset)),
      ...wagonCoupling(),
    ],
    point(end > 0 ? T3.frameFront : T3.frameRear),
  );
}
function buffer(end: number, side: number, inset: number) {
  const y = side * 0.875;
  return [
    box(-0.055, y - 0.15, 0.87, 0.11, 0.3, 0.3, T3.red),
    tube(point(0, y, 1.04), point(end * 0.29, y, 1.04), 0.105, T3.red),
    tube(
      point(end * 0.24, y, 1.04),
      point(end * (0.6 - inset), y, 1.04),
      0.065,
      T3.black,
    ),
    tube(
      point(end * (0.6 - inset), y, 1.04),
      point(end * (0.65 - inset), y, 1.04),
      0.19,
      T3.black,
    ),
  ];
}
