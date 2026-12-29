import { point } from './modular/assembly';
import { box, surface } from './platform-primitives';
import { t11OvalWindow } from './t11-oval-window';
import { T11, t11Part } from './t11-spec';
import { paintedInside } from './cab-interior';
import { ovalSunshade } from './cab-sunshade';

export function t11CabRoof(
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
        T11.black,
      ),
      ...[start, end].map((x, j) => roofEnd(x, y, b, h, j === 0)),
    ];
  }).flat();
}
const T11_WINDOW_Z = 3.2;
const T11_WINDOW_Y = 0.86;
const BAND = T11_WINDOW_Z - 0.36;
const OPENING = 0.72;
function endWall(x: number) {
  return [
    box(x, -1.23, T11.cabFloorZ, 0.07, 2.46, BAND - T11.cabFloorZ, T11.green),
    box(x, -1.23, BAND + OPENING, 0.07, 2.46, 3.65 - BAND - OPENING, T11.green),
    box(x, -0.572, BAND, 0.07, 1.144, OPENING, T11.green),
    ...[-1, 1].map((s) =>
      box(x, s > 0 ? 1.148 : -1.23, BAND, 0.07, 0.082, OPENING, T11.green),
    ),
  ];
}
export function t11CabEnds(shadeReach?: number) {
  return [T11.cabRear, T11.cabFront].map((x, i) =>
    t11Part(`cab-wall:${i}`, [
      ...paintedInside(endWall(x), i === 0 ? 'xMax' : 'xMin'),
      ...[-1, 1].flatMap((s) => [
        ...t11OvalWindow(x + 0.035, s * T11_WINDOW_Y, T11_WINDOW_Z),
        ...(i === 1
          ? ovalSunshade(
              x + 0.075,
              s * T11_WINDOW_Y,
              T11_WINDOW_Z,
              T11.green,
              [0.196, 0.3],
              shadeReach,
            )
          : []),
      ]),
      ...gables(x),
    ]),
  );
}
export function gables(x: number) {
  return Array.from({ length: 16 }, (_, i) => {
    const y = -1.23 + (i * 2.46) / 16,
      b = y + 2.46 / 16;
    const h = (v: number) => 3.65 + 0.25 * (1 - (v / 1.39) ** 2);
    return [-1, 1].map((s) => {
      const p = [
        point(x + 0.035 + s * 0.035, y, 3.65),
        point(x + 0.035 + s * 0.035, b, 3.65),
        point(x + 0.035 + s * 0.035, b, h(b)),
        point(x + 0.035 + s * 0.035, y, h(y)),
      ];
      return surface(s < 0 ? p.reverse() : p, T11.green);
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
  return surface(reverse ? points.reverse() : points, T11.black);
}
