import { G71, G72 } from '../shared/g9-geometry';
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
export function shortFrame(compound = false) {
  return g81Part(
    'tender-frame',
    [
      box(rear, -1.34, 1.04, -2.63 + G80.jointOffset - rear, 2.68, 0.17, red),
      box(rear, -1.34, 1.21, -2.63 + G80.jointOffset - rear, 2.68, 0.02, black),
      ...sides.flatMap((s) => frameSide(s, compound)),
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
function frameSide(s: number, compound: boolean) {
  const y = s * 1.02;
  return [
    ...G80.axles.slice(1).flatMap((x, i) => {
      const start = G80.axles[i] + 0.21,
        end = x - 0.21,
        mid = (start + end) / 2;
      return compound && i === 1
        ? [...piercedPlate(start, mid, y), ...piercedPlate(mid, end, y)]
        : piercedPlate(start, end, y);
    }),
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
function heap(drop: number, start = -5.58, end = -2.12, half = 1.23) {
  const at = (i: number, j: number) =>
    p(
      start + (i * (end - start)) / 10,
      -half + (j * half) / 3,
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
  const back = -6.68;
  return [
    ...(drop
      ? tankLining(s, drop)
      : [-6.59, -5.08, -3.57].flatMap((x) =>
          lining(x, x + 1.44, s * 1.306, 1.32, 2.75),
        )),
    box(
      back,
      y - s * 0.03 - 0.03,
      2.28,
      -2.053 - back,
      0.06,
      0.55 - drop,
      green,
    ),
    box(back, y - 0.045, 2.81 - drop, -2.053 - back, 0.09, 0.04, greenLight),
    ...[-6.72, -2.013].map((x) =>
      tube(p(x, y, 1.24), p(x, y, 2.78 - drop), 0.023, green),
    ),
  ];
}
export function shortTender(
  single = false,
  compound = false,
  early = false,
): Part[] {
  const drop = single ? G71.tenderDrop : 0;
  return [
    g81Part(
      'tender-tank',
      compound ? compoundTank(early) : tankBody(drop),
      'tender',
    ),
    g81Part(
      'coal-bunker',
      compound
        ? compoundBunker(drop)
        : [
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

function tankBody(drop: number) {
  return [
    box(-6.68, -1.3, 1.23, 4.627, 2.6, 1.05, green),
    box(-6.68, -1.24, 2.28, 4.627, 2.48, 0.04, green),
    box(-6.68, -1.24, 2.32, 0.06, 2.48, 0.51 - drop, green),
    box(-2.053, -1.26, 1.23, 0.51, 2.52, 0.06, black),
    ...sides.flatMap((s) => side(s, drop)),
  ];
}

const { back, front, divider } = G72.tank;
function compoundTank(early: boolean) {
  return [
    box(back, -1.3, 1.23, front - back, 2.6, 1.09, green),
    box(back, -1.24, 2.32, divider - back, 2.48, G72.waterLift, green),
    box(back - 0.18, -0.83, 1.23, 0.18, 1.66, 0.49, green),
    box(front, -1.25, 1.23, -2.053 - front, 2.5, 1.19, green),
    box(front, -1.25, 2.42, -2.053 - front, 2.5, 0.035, greenLight),
    box(-2.053, -1.26, 1.23, 0.51, 2.52, 0.06, black),
    ...sides.flatMap((s) => compoundWall(s, early)),
  ];
}
function compoundWall(s: number, early: boolean) {
  const y = s * 1.3,
    at = (x: number, z: number) => p(x, s * 1.302, z);
  const seam = [
    at(back + 0.12, early ? 2.54 : 2.44),
    at(early ? -5.62 : -5.02, early ? 2.54 : 2.44),
    at(-3.06, 1.71),
    at(front - 0.12, 1.71),
  ];
  return [
    box(back, y - s * 0.03 - 0.03, 2.32, front - back, 0.06, 0.39, green),
    box(back, y - 0.036, 2.71, front - back, 0.072, 0.04, greenLight),
    ...(early
      ? earlyTenderSide(s)
      : lining(back + 0.1, front - 0.1, s * 1.307, 1.34, 2.61)),
    ...seam.slice(1).map((b, i) => tube(seam[i], b, 0.009, greenLight)),
    ...[-5.92, -5.02, -4.13, -3.24].map((x) =>
      tube(at(x, 1.38), at(x, 2.57), 0.007, green),
    ),
    tube(p(-2.15, s * 1.29, 1.28), p(-2.15, s * 1.29, 2.52), 0.023, black),
  ];
}
function compoundBunker(drop: number) {
  return [
    box(divider, -1.24, 2.32, 0.06, 2.48, 0.43, green),
    box(front - 0.06, -1.24, 2.32, 0.06, 2.48, 0.43, green),
    ...heap(drop, divider + 0.06, front - 0.06, 1.24),
  ];
}

function earlyTenderSide(s: number) {
  const at = (x: number, z: number) => p(x, 1.314 * s, z);
  return [
    ...[back + 0.07, front - 0.07].map((x) =>
      box(x - 0.02, s * 1.3 - 0.017, 1.235, 0.04, 0.034, 1.47, greenLight),
    ),
    tube(at(-2.15, 2.52), at(-2.19, 2.59), 0.019, black),
    tube(at(-2.19, 2.59), at(-2.28, 2.59), 0.019, black),
    tube(at(-2.28, 2.59), at(-2.32, 2.52), 0.019, black),
    tube(at(-2.32, 2.52), at(-2.32, 1.3), 0.019, black),
  ];
}
