import { point as p } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { G3 as c, g3Part } from './g3-spec';
import { sidePrism } from './g3-shapes';
import { S3O } from '../shared/s3-geometry';

function cylinderCover(s: number) {
  const y = s * 1.155;
  return [
    ...sidePrism(
      [
        [5.16, 1.39],
        [5.16, 1.76],
        [5.72, 1.76],
        [5.94, 1.68],
        [6.02, 1.57],
        [6.02, 1.39],
      ],
      y - 0.266,
      y + 0.266,
      c.black,
    ),
    tube(p(6.16, y, 0.99), p(6.85, y, 0.99), 0.041, c.gearSteel),
    tube(p(6.15, y, 0.99), p(6.29, y, 0.99), 0.077, c.black),
    tube(p(6.82, y, 0.99), p(6.87, y, 0.99), 0.053, c.black),
  ];
}
export function axleSupports(s: number, leading = S3O.leading) {
  const y = s * 0.68;
  return leading.flatMap((x) => [
    box(x - 0.14, y - 0.061, 0.39, 0.28, 0.122, 0.29, c.darkRed),
    box(x - 0.32, y - 0.045, 0.74, 0.64, 0.09, 0.066, c.red),
    tube(p(x - 0.25, y, 0.76), p(x - 0.31, y, 1.1), 0.035, c.darkRed),
    tube(p(x + 0.25, y, 0.76), p(x + 0.31, y, 1.1), 0.035, c.darkRed),
  ]);
}
export function oldenburgDetails() {
  return g3Part(
    'oldenburg-details',
    [-1, 1].flatMap((s) => [...cylinderCover(s), ...axleSupports(s)]),
  );
}
export function oldenburgCabTrim() {
  return g3Part(
    'oldenburg-cab-trim',
    [-1, 1].flatMap((s) => [
      box(-2.04, s * 1.35 - 0.019, 2.39, 1.72, 0.038, 0.054, c.greenLight),
      tube(
        p(-2.04, s * 1.35, 2.46),
        p(-2.04, s * 1.35, 3.35),
        0.021,
        c.greenLight,
      ),
      tube(p(-2.97, s * 1.39, 3.36), p(-0.25, s * 1.39, 3.36), 0.031, c.black),
    ]),
  );
}
