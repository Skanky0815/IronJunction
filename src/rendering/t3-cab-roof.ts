import { point } from './modular/assembly';
import { surface } from './platform-primitives';
import { T3 } from './t3-spec';

export function t3CabRoof(
  start: number,
  end: number,
  half: number,
  z: number,
  rise: number,
) {
  const h = (y: number) => z + rise * (1 - (y / half) ** 2);
  return Array.from({ length: 16 }, (_, i) => {
    const y = -half + (i * half) / 8,
      b = y + half / 8;
    return [
      surface(
        [
          point(start, y, h(y)),
          point(end, y, h(y)),
          point(end, b, h(b)),
          point(start, b, h(b)),
        ],
        T3.black,
      ),
      ...[start, end].map((x, j) => roofEnd(x, y, b, h, j === 0)),
    ];
  }).flat();
}
export function t3CabGables(x: number) {
  const h = (y: number) => 3.44 + 0.26 * (1 - (y / 1.39) ** 2);
  return Array.from({ length: 16 }, (_, i) => {
    const y = -1.23 + (i * 2.46) / 16,
      b = y + 2.46 / 16;
    return [-1, 1].map((side) => {
      const points = [
        point(x + 0.035 + side * 0.035, y, 3.44),
        point(x + 0.035 + side * 0.035, b, 3.44),
        point(x + 0.035 + side * 0.035, b, h(b)),
        point(x + 0.035 + side * 0.035, y, h(y)),
      ];
      return surface(side < 0 ? points.reverse() : points, T3.green);
    });
  }).flat();
}

function roofEnd(
  x: number,
  y: number,
  b: number,
  h: (v: number) => number,
  reverse: boolean,
) {
  const points = [
    point(x, y, h(y) - 0.055),
    point(x, b, h(b) - 0.055),
    point(x, b, h(b)),
    point(x, y, h(y)),
  ];
  return surface(reverse ? points.reverse() : points, T3.black);
}
