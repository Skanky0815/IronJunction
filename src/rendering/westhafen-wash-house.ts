import { point, type Part } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { stationWindow } from './station-windows';
import { benchPart } from './platform-furniture';

const red = 0xa46349,
  trim = 0xe0ceab,
  iron = 0x354e46;
function facade(s: number) {
  const roof = (x: number, y: number) => point(x, s * y, 5.08 - y * 0.66);
  return [
    surface(
      [roof(-5.65, 0), roof(5.65, 0), roof(5.65, 2.38), roof(-5.65, 2.38)],
      0x535f68,
      'stationSlate',
    ),
    box(
      -5.65,
      s * 2.38 - 0.07,
      3.38,
      11.3,
      0.14,
      0.15,
      iron,
      'platformGreenWood',
    ),
    ...[-5.3, 1].map((x) =>
      box(x, s * 2.02 - 0.06, 0.82, 4.3, 0.12, 0.12, trim, 'stationPaint'),
    ),
    box(-5.3, s * 2.02 - 0.08, 3.44, 10.6, 0.16, 0.12, trim, 'stationPaint'),
    box(-2.05, s * 2.08 - 0.05, 2.97, 4.1, 0.1, 0.42, trim, 'stationPaint'),
    ...[-5.19, -1.34, 1.34, 5.19].map((x) =>
      box(x - 0.1, s * 2.03 - 0.09, 0.4, 0.2, 0.18, 3.06, red, 'hutBrick'),
    ),
    ...gable(s),
  ];
}
function openings(s: number): Part[] {
  return [-4.18, -2.36, 0, 2.36, 4.18].map((x) => ({
    id: 'wash-window:' + s + ':' + x,
    origin: point(x, s * 2.01),
    yaw: s > 0 ? 0 : Math.PI,
    shapes: stationWindow(
      x ? 1.06 : 1.55,
      x || s < 0 ? 0.98 : 0.43,
      !x && s > 0,
      x || s < 0 ? 1.66 : 2.26,
    ),
  }));
}
function porch() {
  return [
    surface(
      [
        point(-1.88, 2, 2.95),
        point(1.88, 2, 2.95),
        point(1.88, 3.16, 2.68),
        point(-1.88, 3.16, 2.68),
      ],
      0x455754,
      'stationSlate',
    ),
    box(-1.88, 3.09, 2.57, 3.76, 0.1, 0.12, iron, 'platformIron'),
    ...[-1, 1].map((s) =>
      tube(
        point(s * 1.35, 2.08, 1.87),
        point(s * 1.35, 3.13, 2.65),
        0.058,
        iron,
        'platformIron',
      ),
    ),
    box(2.64, -0.94, 4.37, 0.7, 0.76, 1.85, red, 'hutBrick'),
    box(2.56, -1.02, 6.12, 0.86, 0.92, 0.19, trim, 'platformStone'),
    box(2.71, -0.86, 6.31, 0.56, 0.6, 0.015, 0x35312d),
  ];
}
export function washHouse(): Part[] {
  return [
    {
      id: 'wash-office',
      origin: point(),
      shapes: [
        box(-5.38, -2.07, 0, 10.76, 4.14, 0.43, 0x948674, 'platformStone'),
        box(-5.3, -2, 0.43, 10.6, 4, 3.33, red, 'hutBrick'),
        ...[-1, 1].flatMap(facade),
        ...porch(),
      ],
    },
    ...[-1, 1].flatMap(openings),
    { ...benchPart(), origin: point(-3.3, 2.47, 0.43) },
  ];
}

function gable(s: number) {
  return [
    surface(
      [
        point(s * 5.3, -2, 3.75),
        point(s * 5.3, 2, 3.75),
        point(s * 5.3, 0, 5.08),
      ],
      red,
      'hutBrick',
    ),
    ...[0, 1, 2, 3].map((i) =>
      box(
        s * 5.31 - 0.04,
        -0.48,
        3.93 + i * 0.13,
        0.08,
        0.96,
        0.08,
        iron,
        'platformGreenWood',
      ),
    ),
  ];
}
