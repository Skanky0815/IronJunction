import { S4 } from '../shared/s3-geometry';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { G3 as c, g3Part } from './g3-spec';
import { axles } from './g3-wheels';
import { sidePrism } from './g3-shapes';
import {
  axleBox,
  frameOpening,
  ladder,
  rearFittings,
  waterNeck,
  coal,
  steps,
} from './s3-tender';

const sides = [-1, 1];
function bogie(a: number, b: number, s: number) {
  const y = s * 1.04;
  return [
    box(a - 0.34, y - 0.045, 0.72, b - a + 0.68, 0.09, 0.15, c.red),
    box(a - 0.16, y - 0.075, 0.87, b - a + 0.32, 0.15, 0.07, c.darkRed),
    ...frameOpening(a, b, s),
    ...[a, b].flatMap((x) => axleBox(x, s)),
    box((a + b) / 2 - 0.13, y - 0.05, 0.35, 0.26, 0.1, 0.4, c.red),
  ];
}
function chassis({ rear, tenderAxles }: typeof S4) {
  const [a, b, d, e] = tenderAxles;
  return g3Part(
    'tender-frame',
    [
      ...axles(tenderAxles, 0.5, 1.15),
      ...sides.flatMap((s) => [
        ...bogie(a, b, s),
        ...bogie(d, e, s),
        box(rear, s * 1.023 - 0.06, 0.94, -2.18 - rear, 0.12, 0.2, c.red),
        ...steps(s),
      ]),
      box(rear, -1.325, 1.14, -2.18 - rear, 2.65, 0.07, c.black),
      box(-2.36, -0.14, 0.92, 0.39, 0.28, 0.12, c.black),
    ],
    'tender',
  );
}
function wall(s: number, back: number) {
  const y = s * 1.344;
  return [
    box(back, y - 0.023, 1.21, -2.65 - back, 0.046, 1.16, c.green),
    ...sidePrism(
      [
        [back, 2.37],
        [back, 2.64],
        [-3.61, 2.64],
        [-3.34, 2.61],
        [-2.95, 2.49],
        [-2.76, 2.47],
        [-2.65, 2.4],
        [-2.65, 2.37],
      ],
      s * 1.27,
      s * 1.367,
      c.green,
    ),
    tube(point(back, y, 2.64), point(-3.61, y, 2.64), 0.019, c.greenLight),
    tube(point(back, y, 2.34), point(-5.3, y, 2.34), 0.027, c.greenLight),
    tube(point(-5.3, y, 2.34), point(-3.47, y, 1.69), 0.027, c.greenLight),
    tube(point(-3.47, y, 1.69), point(-2.65, y, 1.69), 0.027, c.greenLight),
    box(-2.65, y - 0.033, 1.21, 0.42, 0.066, 1.05, c.green),
  ];
}
export function erfurtTender(bare: boolean, spec = S4) {
  const rear = spec.rear,
    base = chassis(spec),
    back = rear + 0.38;
  if (bare) return [base];
  return [
    base,
    g3Part(
      'tender-body',
      [
        box(back, -1.321, 1.21, -2.65 - back, 2.642, 1.16, c.green),
        box(back, -1.27, 2.37, -7.02 - back, 2.54, 0.27, c.green),
        box(-3.19, -1.27, 2.37, 0.54, 2.54, 0.12, c.green),
        ...sides.flatMap((s) => wall(s, back)),
        ...sides.flatMap((s) => coal(s, true)),
      ],
      'tender',
    ),
    g3Part('tender-water-neck', waterNeck(), 'tender', point(-0.96)),
    g3Part(
      'tender-rear',
      [...sides.flatMap(ladder), ...rearFittings()],
      'tender',
      point(rear + 7.5),
    ),
  ];
}
