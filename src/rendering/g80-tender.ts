import { G71 } from '../shared/g9-geometry';
import { G80 } from '../shared/g80-geometry';
import { G81, g81Part } from './g81-spec';
import { point as p, type Part } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { lining } from './prussian-tank-lining';
import { g81TenderDoors } from './g81-tender-door';
import { g81WaterHatch } from './g81-water-hatch';
import { entrySteps } from './g81-tender';
import { piercedPlate } from './g81-tender-frame-plates';
const g81WaterOffset = p(G80.water.x, 0, G80.water.z - 0.085);
const { red, darkRed, green, greenLight, black } = G81;
const rear = G81.rear - 2 * G80.shift;
const sides = [-1, 1];
export function shortFrame() {
  return g81Part(
    'tender-frame',
    [
      box(rear, -1.34, 1.04, -2.63 + G80.jointOffset - rear, 2.68, 0.17, red),
      box(rear, -1.34, 1.21, -2.63 + G80.jointOffset - rear, 2.68, 0.02, black),
      ...sides.flatMap(frameSide),
      ...G80.axles.map((x) =>
        tube(p(x, -0.83, 0.5), p(x, 0.83, 0.5), 0.075, black),
      ),
    ],
    'tender',
  );
}
export function tenderSteps() {
  return g81Part(
    'tender-entry',
    sides.flatMap((s) => entrySteps(s, 1.29)),
    'tender',
    p(G80.jointOffset),
  );
}
function frameSide(s: number) {
  const y = s * 1.02;
  return [
    ...G80.axles
      .slice(1)
      .flatMap((x, i) => piercedPlate(G80.axles[i] + 0.21, x - 0.21, y)),
    box(rear, y - 0.06, 0.89, -2.63 + G80.jointOffset - rear, 0.12, 0.15, red),
    ...bearings(s, y),

    ...[0.65, 1].map((z) =>
      box(rear + 0.07, s * 1.31 - 0.16, z, 0.3, 0.32, 0.04, red),
    ),
    tube(
      p(rear + 0.22, s * 1.31, 0.62),
      p(rear + 0.22, s * 1.31, 1.23),
      0.024,
      red,
    ),
  ];
}
function heap(drop: number) {
  const at = (i: number, j: number) =>
    p(
      -5.58 + i * 0.346,
      -1.23 + j * 0.41,
      2.75 -
        drop +
        0.18 * Math.sin((i * Math.PI) / 10) * Math.sin((j * Math.PI) / 6),
    );
  return Array.from({ length: 10 }, (_, i) =>
    Array.from({ length: 6 }, (_, j) => [
      surface([at(i, j), at(i + 1, j), at(i, j + 1)], 0x30352b, 'coal'),
      surface([at(i + 1, j + 1), at(i, j + 1), at(i + 1, j)], 0x30352b, 'coal'),
    ]).flat(),
  ).flat();
}
function tankLining(s: number, drop: number) {
  return [
    ...lining(-6.59, -2.14, s * 1.306, 1.32, 2.75 - drop),
    ...Array.from({ length: 18 }, (_, i) => {
      const x = -5.62 + i * 0.185,
        z = 2.52 - drop - i * 0.052;
      return tube(p(x, s * 1.299, z), p(x, s * 1.315, z), 0.015, greenLight);
    }),
  ];
}
function side(s: number, drop: number) {
  const y = s * 1.3;
  return [
    ...(drop
      ? tankLining(s, drop)
      : [-6.59, -5.08, -3.57].flatMap((x) =>
          lining(x, x + 1.44, s * 1.306, 1.32, 2.75),
        )),
    box(-6.68, y - s * 0.03 - 0.03, 2.28, 4.627, 0.06, 0.55 - drop, green),
    box(-6.68, y - 0.045, 2.81 - drop, 4.627, 0.09, 0.04, greenLight),
    ...[-6.72, -2.013].map((x) =>
      tube(p(x, y, 1.24), p(x, y, 2.78 - drop), 0.023, green),
    ),
  ];
}
export function shortTender(single = false): Part[] {
  const drop = single ? G71.tenderDrop : 0;
  return [
    g81Part(
      'tender-tank',
      [
        box(-6.68, -1.3, 1.23, 4.627, 2.6, 1.05, green),
        box(-6.68, -1.24, 2.28, 4.627, 2.48, 0.04, green),
        box(-6.68, -1.24, 2.32, 0.06, 2.48, 0.51 - drop, green),
        box(-2.053, -1.26, 1.23, 0.51, 2.52, 0.06, black),
        ...sides.flatMap((s) => side(s, drop)),
      ],
      'tender',
    ),
    g81Part(
      'coal-bunker',
      [
        box(-5.64, -1.24, 2.32, 0.06, 2.48, 0.53 - drop, green),
        box(-2.113, -1.24, 2.32, 0.06, 2.48, 0.53 - drop, green),
        ...heap(drop),
      ],
      'tender',
    ),
    ...g81TenderDoors().map((q) => ({ ...q, origin: p(G80.jointOffset) })),
    ...g81WaterHatch().map((q) => ({ ...q, origin: g81WaterOffset })),
  ];
}
function bearings(s: number, y: number) {
  return G80.axles.flatMap((x) => [
    box(x - 0.21, y - 0.07, 0.4, 0.42, 0.14, 0.64, red),
    box(x - 0.15, y - 0.12, 0.38, 0.3, 0.24, 0.26, darkRed),
    tube(p(x, y, 0.5), p(x, y + s * 0.19, 0.5), 0.093, red),
    ...[0.31, 0.38, 0.46].map((r, i) =>
      box(
        x - r,
        y + s * 0.12 - 0.07,
        0.78 + i * 0.043,
        2 * r,
        0.14,
        0.037,
        darkRed,
      ),
    ),
  ]);
}
