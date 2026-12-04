import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T3, t3Part } from './t3-spec';

export function t3AirPump() {
  const x = 1.57,
    y = 0.84;
  return t3Part('air-pump', [
    ...[1.65, 2.37].map((z) => box(x - 0.1, 0.5, z, 0.2, 0.34, 0.07, T3.black)),
    tube(point(x, y, 1.51), point(x, y, 1.96), 0.145, T3.black),
    tube(point(x, y, 2.12), point(x, y, 2.56), 0.106, T3.black),
    tube(point(x, y, 1.96), point(x, y, 2.13), 0.038, T3.steel),
    ...[1.51, 1.92].map((z) =>
      tube(point(x, y, z), point(x, y, z + 0.045), 0.163, 0x59604e),
    ),
    ...[2.12, 2.52].map((z) =>
      tube(point(x, y, z), point(x, y, z + 0.04), 0.122, 0x59604e),
    ),
    ...pumpPipes(x, y),
  ]);
}
function pumpPipes(x: number, y: number) {
  return [
    tube(point(x, y, 2.57), point(1.31, y, 2.57), 0.025, T3.brass),
    tube(point(1.31, y, 2.57), point(1.31, 0.54, 2.57), 0.025, T3.brass),
    tube(point(x + 0.13, y, 1.65), point(x + 0.22, y, 1.65), 0.026, T3.black),
    tube(
      point(x + 0.22, y, 1.65),
      point(x + 0.22, 1.12, 1.43),
      0.026,
      T3.black,
    ),
    tube(
      point(x + 0.22, 1.12, 1.43),
      point(-0.88, 1.12, 1.43),
      0.026,
      T3.black,
    ),
    tube(point(-0.88, 1.12, 1.43), point(-0.88, 1.12, 0.96), 0.026, T3.black),
  ];
}
