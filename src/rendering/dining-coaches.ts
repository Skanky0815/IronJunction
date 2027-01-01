import { brakeCabInterior } from './brake-cab-interior';
import { diningCars, type Dining } from '../shared/dining-coaches';
import { expressPart, EXPRESS as E } from './express-coach-spec';
import { box, tube } from './platform-primitives';
import { point, type Part } from './modular/assembly';
export { diningSigns } from './dining-signs';

const oak = 0x613720,
  trim = 0xdeaf5b,
  linen = 0xf5ecd1;
const sides = [-1, 1];
function table(x: number, s: number) {
  const y = s * 0.84;
  return [
    box(x - 0.09, y - 0.09, E.floor, 0.18, 0.18, 0.72, oak),
    box(x - 0.34, y - 0.49, 2.02, 0.68, 0.98, 0.055, linen),
    box(x - 0.34, s * 0.35 - 0.015, 1.87, 0.68, 0.03, 0.18, linen),
    tube(point(x, y, 2.07), point(x, y, 2.28), 0.025, trim),
    tube(point(x, y, 2.28), point(x, y, 2.39), 0.09, 0xe7be85),
    ...sides.flatMap((d) => [
      box(x + d * 0.59 - 0.19, y - 0.49, 1.32, 0.38, 0.98, 0.44, oak),
      box(x + d * 0.77 - 0.045, y - 0.49, 1.7, 0.09, 0.98, 0.57, 0x79322a),
    ]),
  ];
}
function kitchen(v: Dining) {
  const x = diningCars[v].tables.at(-1)! + 0.94;
  return expressPart('galley', [
    box(x, -1.38, 1.3, 0.075, 2.04, 2.1, oak, 'timber'),
    box(x + 0.04, 0.59, 1.3, 8.05 - x, 0.065, 2.1, oak, 'timber'),
    box(x + 0.16, -1.37, 1.3, 7.84 - x, 0.59, 0.8, oak, 'timber'),
    box(x + 0.16, -1.38, 2.1, 7.84 - x, 0.61, 0.06, 0xaba9a2),
    ...diningCars[v].kitchen.map((a) =>
      tube(point(a, -1.08, 2.16), point(a, -1.08, 2.32), 0.16, 0x574038),
    ),
    box(7.5, -0.74, 1.3, 0.55, 1.27, 1.85, oak, 'timber'),
  ]);
}
export function teakFinish(parts: Part[]) {
  return parts.map((part) => ({
    ...part,
    shapes: part.shapes.map((shape) =>
      shape.material === 'coachPaint'
        ? { ...shape, material: 'wagonTeak' as const }
        : shape,
    ),
  }));
}
export function diningFittings(v: Dining) {
  return [
    brakeCabInterior(
      'express:brake-interior',
      'express',
      point(8.49, -0.57, E.floor),
      Math.PI,
    ),
    kitchen(v),

    expressPart(
      'saloon',
      diningCars[v].tables.flatMap((x) => sides.flatMap((s) => table(x, s))),
    ),
  ];
}
