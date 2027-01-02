import { tankStraps } from './s101-details';
import { passengerTender } from './p42-tender';
import { compoundNeck, compoundRear } from './s101-fittings';
import { tenTenderFrame } from './s10-tender-frame';
import { tenderPassage } from './s10-passage';
import { panelFrame, tenderPanel } from './prussian-panel';
import { prussianLine } from './prussian-tank-lining';
import { oldenburgTender } from './p42-oldenburg';
import {
  P10,
  P42,
  S4,
  S102,
  S3O,
  S52O,
  tenTenderBase,
} from '../shared/s3-geometry';
import { point } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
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
export function bogie(a: number, b: number, s: number) {
  const y = s * 1.04;
  return [
    box(a - 0.34, y - 0.045, 0.72, b - a + 0.68, 0.09, 0.15, c.red),
    box(a - 0.16, y - 0.075, 0.87, b - a + 0.32, 0.15, 0.07, c.darkRed),
    ...frameOpening(a, b, s),
    ...[a, b].flatMap((x) => axleBox(x, s)),
    box((a + b) / 2 - 0.13, y - 0.05, 0.35, 0.26, 0.1, 0.4, c.red),
  ];
}
function chassis(spec: typeof S4) {
  const { rear, tenderAxles } = spec;
  if ('drive' in spec) return tenTenderFrame(spec);
  const span = -2.18 - rear;
  const [a, b, d, e] = tenderAxles;
  return g3Part(
    'tender-frame',
    [
      ...axles(tenderAxles, 0.5, 1.15),
      ...sides.flatMap((s) => [
        ...bogie(a, b, s),
        ...bogie(d, e, s),
        box(rear, s * 1.023 - 0.06, 0.94, span, 0.12, 0.2, c.red),
        ...steps(s),
      ]),
      box(rear, -1.325, 1.14, span, 2.65, 0.07, c.black),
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
export function erfurtTender(
  bare: boolean,
  spec = S4,
  customBody?: (back: number) => ReturnType<typeof g3Part>,
  tankColor?: number,
) {
  const rear = spec.rear,
    base = chassis(spec),
    back = rear + 0.38;
  if (bare) return [base];
  if ('drive' in spec) return [base, ...largeTender(back, spec)];
  return [
    base,
    customBody ? customBody(back) : tenderBody(spec, back),
    g3Part('tender-water-neck', waterNeck(), 'tender', point(-0.96)),
    g3Part(
      'tender-rear',
      [...sides.flatMap(ladder), ...rearFittings(tankColor)],
      'tender',
      point(rear + 7.5),
    ),
  ];
}

function largeTender(back: number, spec: typeof S4) {
  const { rear, water, coal } = spec;
  const top = water.z - 0.15,
    compound = 'drive' in spec && spec.drive === 1,
    start = spec === P10 ? -8.38 : compound ? -8.03 : -8.07,
    h = coal.z - (compound ? 0.19 : 0.01);
  return [
    g3Part(
      'tender-body',
      [
        box(rear, -1.34, tenTenderBase, back - rear, 2.68, 0.028, c.black),
        waterTank(back, top),
        box(start, -1.19, top, 0.08, 2.38, h - top, c.green),
        box(-3.01, -1.19, top, 0.08, 2.38, h - top - 0.17, c.green),
        ...(compound || spec === S102 ? sides.flatMap(tankStraps) : []),
        ...sides.flatMap((s) => tankSide(s, back, start, top, h, spec)),
      ],
      'tender',
    ),
    ...largeFittings(compound, water.x, top, rear),
  ];
}
function waterTank(back: number, top: number) {
  return box(
    back,
    -1.367,
    tenTenderBase,
    -2.81 - back,
    2.734,
    top - tenTenderBase,
    c.green,
  );
}
function largeFittings(
  compound: boolean,
  x: number,
  top: number,
  rear: number,
) {
  if (compound)
    return [
      g3Part('tender-water-neck', compoundNeck(), 'tender'),
      compoundRear(),
    ];
  return [
    g3Part(
      'tender-water-neck',
      waterNeck(),
      'tender',
      point(x + 6.68, 0, top - 2.64),
    ),
    g3Part(
      'tender-rear',
      [...sides.flatMap(ladder), ...rearFittings()],
      'tender',
      point(rear + 7.5, 0, top - 2.73),
    ),
  ];
}

function tankSide(
  s: number,
  back: number,
  start: number,
  top: number,
  h: number,
  spec: typeof S4,
) {
  const mountain = spec === P10;
  const compound = 'drive' in spec && spec.drive === 1;
  const y = 1.367 * s;
  return [
    tube(point(back, y, top), point(-2.81, y, top), 0.024, c.greenLight),
    ...tenderPassage(s, compound),
    ...tankLining(s, back, top, compound || spec === S102),
    ...bunker(s, start, top, h),
    ...(mountain ? [] : bunkerLining(s, start, top, h)),
    ...coalPile(s, start, h, compound),
  ];
}
function tankLining(s: number, back: number, top: number, straps: boolean) {
  const y = s * 1.38,
    lo = tenTenderBase + 0.09,
    hi = top - 0.09;
  if (!straps) return tenderPanel(back + 0.074, -2.884, y, lo, hi);
  const edges = [back, -7.33, -5.17, -2.81];
  return edges
    .slice(1)
    .flatMap((x, i) => panelFrame(edges[i] + 0.074, x - 0.074, y, lo, hi));
}
function bunker(s: number, start: number, top: number, h: number) {
  const y = 1.19 * s;
  return [
    ...sidePrism(
      [
        [start, top],
        [start, h],
        [-3.61, h],
        [-2.93, h - 0.17],
        [-2.93, top],
      ],
      y - 0.042,
      y + 0.042,
      c.green,
    ),
    tube(point(start, y, h), point(-3.61, y, h), 0.02, c.black),
    tube(point(-3.61, y, h), point(-2.93, y, h - 0.17), 0.02, c.black),
  ];
}
function bunkerLining(s: number, start: number, top: number, h: number) {
  return prussianLine(
    [
      [start + 0.09, top + 0.07],
      [start + 0.09, h - 0.08],
      [-3.62, h - 0.08],
      [-3.02, h - 0.23],
      [-3.02, top + 0.07],
      [start + 0.09, top + 0.07],
    ].map(([x, z]) => point(x, s * 1.244, z)),
  );
}
function coalPile(s: number, start: number, h: number, compound: boolean) {
  const rows = [
    [start + 0.01, h - 0.12, h - 0.17],
    [-6.66, h - 0.04, h - 0.13],
    [-5.54, h + (compound ? 0.19 : 0.01), h - 0.13],
    [-3.71, h - 0.08, h - 0.17],
    [-2.97, h - 0.25, h - 0.28],
  ];
  const peak = (i: number) => point(rows[i][0], 0, rows[i][1]);
  const edge = (i: number) => point(rows[i][0], s * 1.16, rows[i][2]);
  return rows
    .slice(1)
    .flatMap((_, i) => [
      surface(
        s > 0
          ? [peak(i), peak(i + 1), edge(i)]
          : [edge(i), peak(i + 1), peak(i)],
        0x30352b,
        'coal',
      ),
      surface(
        s > 0
          ? [edge(i), peak(i + 1), edge(i + 1)]
          : [edge(i + 1), peak(i + 1), edge(i)],
        0x30352b,
        'coal',
      ),
    ]);
}

function tenderBody(spec: typeof S4, back: number) {
  if (spec === S52O)
    return oldenburgTender(spec.rear, [-7.16, -6.14, -5.1, -4.06, -3.02]);
  return spec === S3O
    ? oldenburgTender(spec.rear)
    : spec === P42
      ? passengerTender()
      : g3Part(
          'tender-body',
          [
            box(back, -1.321, 1.21, -2.65 - back, 2.642, 1.16, c.green),
            box(back, -1.27, 2.37, -7.02 - back, 2.54, 0.27, c.green),
            box(-3.19, -1.27, 2.37, 0.54, 2.54, 0.12, c.green),
            ...sides.flatMap((s) => wall(s, back)),
            ...sides.flatMap((s) => coal(s, true)),
          ],
          'tender',
        );
}
