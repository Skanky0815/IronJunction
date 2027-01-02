import { G3 as c, g3Part } from './g3-spec';
import { g3Cab } from './g3-cab';
import { uprightRevolve } from './g3-shapes';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';

export const unionCabDrop = 0.26;
const unionSill = 2.25;

export function compoundCab(union: boolean) {
  return g3Cab(
    [
      union ? [-1.075, -0.705] : [-1.21, -0.81],
      union ? [-0.46, -0.09] : [-0.51, -0.11],
    ],
    union ? -2.37 : -1.95,
    union
      ? { sill: unionSill, head: 3.04, drop: unionCabDrop, rounded: true }
      : { sill: 2.36, head: 3.23 },
  ).filter((p) => p.id !== 'g3:cab-roof-vent');
}

function chimney(union: boolean) {
  return union ? shortStack() : tallStack();
}
function shortStack() {
  return uprightRevolve(
    c.chimneyX,
    0,
    [
      [2.46, 0.34],
      [2.62, 0.28],
      [2.68, 0.205],
      [3.52, 0.245],
      [3.54, 0.263],
      [3.59, 0.263],
      [3.59, 0.2],
    ],
    c.black,
  );
}
function tallStack() {
  return uprightRevolve(
    c.chimneyX,
    0,
    [
      [2.46, 0.36],
      [2.61, 0.33],
      [2.68, 0.255],
      [2.96, 0.204],
      [2.98, 0.239],
      [3.015, 0.239],
      [3.03, 0.206],
      [4.2, 0.254],
      [4.21, 0.273],
      [4.25, 0.273],
      [4.25, 0.214],
    ],
    c.black,
  );
}

function feedPath(union: boolean) {
  return union
    ? [
        [0.18, 0.76, 2.34],
        [0.51, 0.76, 2.34],
        [0.61, 0.76, 2.26],
        [0.61, 0.76, 1.91],
        [0.69, 0.76, 1.79],
        [1.71, 0.76, 1.65],
        [3.51, 0.76, 1.65],
        [3.87, 0.78, 1.71],
        [3.87, 0.78, 2.1],
      ]
    : [
        [0.35, 0.78, 1.14],
        [0.58, 0.78, 1.48],
        [0.81, 0.78, 1.62],
        [1.16, 0.78, 1.65],
        [3.51, 0.78, 1.65],
        [3.68, 0.78, 1.69],
        [3.79, 0.78, 1.8],
        [3.87, 0.78, 2.1],
      ];
}

function fittings(s: number, union: boolean) {
  const at = (x: number, y: number, z: number) => point(x, s * y, z);
  const path = feedPath(union).map(([x, y, z]) => at(x, y, z));
  return [
    ...path.slice(1).map((b, i) => tube(path[i], b, 0.021, c.greenLight)),
    tube(at(3.87, 0.6, 2.1), at(3.87, 0.81, 2.1), 0.072, c.black),
    tube(at(3.87, 0.78, 2.1), at(3.87, 0.78, 2.22), 0.05, c.brass),
    tube(
      at(0.86, 0.64, union ? 1.77 : 1.65),
      at(0.86, 0.78, union ? 1.77 : 1.65),
      0.027,
      c.black,
    ),
    tube(at(2.4, 0.64, 1.65), at(2.4, 0.78, 1.65), 0.027, c.black),
    tube(at(0.17, 0.5, 2.5), at(6.32, 0.5, 2.5), 0.019, c.greenLight),
    ...[0.66, 2.59, 3.98, 5.51, 6.31].map((x) =>
      tube(at(x, 0.5, 2.5), at(x, 0.385, 2.41), 0.015, c.black),
    ),
  ];
}

function guides(s: number) {
  const y = s * 1.14;
  return [
    box(5.72, s * 0.622 - 0.088, 2.18, 0.46, 0.176, 0.19, c.black),
    box(4.3, y - 0.046, 0.405, 1.27, 0.092, 0.057, c.gearSteel),
    box(4.27, y - 0.067, 0.405, 0.064, 0.134, 0.48, c.red),
    tube(
      point(5.96, s * 0.99, 1.5),
      point(5.96, s * 1.19, 1.5),
      0.137,
      c.black,
    ),
    tube(
      point(5.96, s * 1.19, 1.5),
      point(5.96, s * 1.22, 1.5),
      0.108,
      c.green,
    ),
  ];
}

export function compoundDetails(union: boolean) {
  return [
    g3Part('chimney', chimney(union)),
    g3Part(
      'feed-pipes',
      [-1, 1].flatMap((s) => fittings(s, union)),
    ),
    g3Part('lower-guides', [-1, 1].flatMap(guides)),
    g3Part(
      'cab-sill',
      [-1, 1].map((s) =>
        box(
          c.cabRear,
          s * 1.35 - 0.032,
          (union ? unionSill : 2.36) - 0.06,
          1.53,
          0.064,
          0.044,
          c.greenLight,
        ),
      ),
    ),
  ];
}
