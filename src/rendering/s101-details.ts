import { S101, tenTankTop, tenTenderBase } from '../shared/s3-geometry';
import { G3 as c } from './g3-spec';
import { squareHandleLamp } from './loco-lamp-shapes';
import { point as p } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { sidePrism } from './g3-shapes';

export const compoundSignZ = S101.boilerZ + 0.52;

export function upperLamp() {
  const x = S101.doorX + 0.22,
    z = S101.boilerZ + 0.66;
  return [
    box(x - 0.17, -0.07, z - 0.22, 0.24, 0.14, 0.045, c.black),
    ...squareHandleLamp(x, 0, z, 0.04),
  ];
}

export function compoundFireboxSide(s: number) {
  const y = s * 0.794;
  return [
    ...sidePrism(
      [
        [-0.33, 1.63],
        [-0.33, 2.76],
        [1.73, 2.76],
        [1.87, 2.42],
        [2.28, 2.08],
        [1.47, 1.63],
      ],
      Math.min(s * 0.635, y),
      Math.max(s * 0.635, y),
      c.green,
    ),
    box(-0.32, s * 0.817 - 0.04, 2.41, 2.16, 0.08, 0.055, c.greenLight),
    ...[0.04, 0.39, 0.72, 1.37, 1.62].map((x) =>
      tube(p(x, s * 0.77, 2.91), p(x, s * 0.842, 2.91), 0.035, c.greenLight),
    ),
    tube(p(1, s * 0.77, 2.94), p(1, s * 0.89, 2.94), 0.106, c.green),
    tube(p(1, s * 0.88, 2.94), p(1, s * 0.91, 2.94), 0.048, c.black),
  ];
}

export function innerDeck() {
  const { deck, drivers } = S101;
  const [a, b] = drivers.slice(1);
  return [-1, 1].flatMap((s) =>
    [
      [-0.32, a - 0.9],
      [a + 0.9, b - 0.9],
      [b + 0.9, 8.86],
    ].map(([from, to]) =>
      box(from, s * 0.715 - 0.2, deck - 0.04, to - from, 0.4, 0.035, c.black),
    ),
  );
}

export function tankStraps(s: number) {
  const h = tenTankTop - tenTenderBase;
  return [-7.33, -5.17, -2.84].map((x) =>
    box(
      x - 0.028,
      s * 1.378 - 0.017,
      tenTenderBase,
      0.056,
      0.034,
      h,
      c.greenLight,
    ),
  );
}
