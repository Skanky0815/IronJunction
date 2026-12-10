import {
  p8TenderPoint,
  raiseTenderPoint,
  P8_WATER_INLET,
} from '../shared/p8-geometry';
export { p8TenderPoint, raiseTenderPoint } from '../shared/p8-geometry';
import { g81TenderDoors } from './g81-tender-door';
import { g81TenderLining } from './g81-tender-lining';
import { g81WaterHatch } from './g81-water-hatch';
import { g81TenderRear } from './g81-tender-rear';
import { G81 } from './g81-spec';
import { p8Component } from './p8-components';
import { point } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { P8, p8Part } from './p8-spec';
export function p8Tender() {
  return p8Component(tenderParts(), raiseTenderPoint, 'tender');
}
function tenderParts() {
  return [
    tenderTank(),
    p8Part('tender-bunker', bunker(), 'tender'),
    p8Part('tender-coal', coal(), 'tender'),
    ...p8Component(g81WaterHatch(), p8TenderPoint, 'tender'),
    ...p8Component(g81TenderDoors(), p8TenderDoorPoint, 'tender'),
    ...p8Component([tenderLining()], p8TenderPoint, 'tender'),
    ...p8Component(
      [
        p8Part(
          'tender-rear',
          g81TenderRear().filter((s) => s.kind === 'tube'),
        ),
      ],
      p8TenderPoint,
      'tender',
    ),
    p8Part('tender-rivets', rivets(), 'tender'),
    p8Part('tender-rear-chest', rearChest(), 'tender'),
    p8Part('tender-details', details(), 'tender'),
  ];
}
function tenderLining() {
  return p8Part(
    'tender-lining',
    g81TenderLining().filter(
      (s) => s.kind === 'tube' && Math.max(s.from.z, s.to.z) < 2.5,
    ),
  );
}
function tenderTank() {
  return p8Part(
    'tender-tank',
    [
      box(-8.25, -1.3, 1.31, 5.7, 2.6, 1.31, P8.green),
      box(-8.28, -1.34, 2.62, 5.76, 2.68, 0.06, P8.green),
    ],
    'tender',
  );
}
function bunker() {
  return [
    ...[-1, 1].flatMap((s) => [
      box(
        P8.bunkerRear,
        s * 1.16 - 0.035,
        2.68,
        P8.bunkerFront - P8.bunkerRear,
        0.07,
        0.335,
        P8.black,
      ),
      tube(
        point(-7.36, s * 1.2, 3.015),
        point(P8.bunkerFront, s * 1.2, 3.015),
        0.026,
        P8.black,
      ),
    ]),
    box(-7.4, -1.2, 2.68, 0.065, 2.4, 0.335, P8.black),
  ];
}
function coal() {
  const h = (u: number, v: number) =>
    2.885 +
    0.185 * Math.sin(u * Math.PI) * Math.sin(v * Math.PI) +
    0.0125 * Math.sin(u * 33 + v * 17);
  return Array.from({ length: 12 }, (_, i) =>
    Array.from({ length: 6 }, (_, j) => {
      const p = (a: number, b: number) =>
        point(
          P8.coalRear + a * (P8.coalFront - P8.coalRear),
          -1.11 + b * 2.22,
          h(a, b) - 0.19 * Math.max(0, (a - 0.8) / 0.2),
        );
      return surface(
        [
          p(i / 12, j / 6),
          p((i + 1) / 12, j / 6),
          p((i + 1) / 12, (j + 1) / 6),
          p(i / 12, (j + 1) / 6),
        ],
        0x30352b,
        'coal',
      );
    }),
  ).flat();
}
function details() {
  return [
    ...[-1, 1].flatMap((s) => [
      box(-2.55, s * 0.93 - 0.035, 1.31, 0.06, 0.5, 1.02, P8.green),
      tube(
        point(-2.52, s * 1.21, 1.35),
        point(-2.52, s * 1.21, 2.7),
        0.023,
        P8.green,
      ),
      ...entrySteps(s),
      ...[0.62, 0.96].map((z) =>
        box(-8.52, s * 1.29 - 0.15, z, 0.28, 0.3, 0.04, P8.red),
      ),
      tube(
        point(-8.38, s * 1.29, 0.6),
        point(-8.38, s * 1.29, 1.33),
        0.024,
        P8.red,
      ),
      tube(
        point(-8.27, s * 1.15, 1.35),
        point(-8.27, s * 1.15, 2.75),
        0.023,
        P8.green,
      ),
    ]),
    box(-2.56, -0.45, 1.34, 0.4, 0.9, 0.045, P8.black),
  ];
}

function rearChest() {
  return [
    box(
      P8.rear - 0.08,
      -1.35,
      1.27,
      -8.25 - (P8.rear - 0.08),
      2.7,
      0.04,
      P8.black,
    ),
    box(-8.55, -0.85, 1.32, 0.3, 1.7, 0.34, P8.green),
    box(-8.56, -0.87, 1.66, 0.32, 1.74, 0.035, P8.green),
    tube(point(-8.4, -0.78, 1.83), point(-8.4, 0.78, 1.83), 0.135, P8.green),
    ...[-0.58, 0.58].flatMap((y) => [
      box(-8.51, y - 0.025, 1.695, 0.22, 0.05, 0.035, P8.green),
      tube(
        point(-8.4, y - 0.02, 1.83),
        point(-8.4, y + 0.02, 1.83),
        0.145,
        P8.greenLight,
      ),
    ]),
  ];
}

export const P8_WATER_HATCH = P8_WATER_INLET;
export function p8TenderDoorPoint(p: ReturnType<typeof point>) {
  const q = p8TenderPoint(p);
  const top = 1.31 + (2.7 - 1.31) / (1 + P8.tenderRise / 1.37);
  const originalTop = p8TenderPoint(point(0, 0, 2.45)).z;
  return {
    ...q,
    x: q.x + 0.23,
    z: 1.31 + ((q.z - 1.31) * (top - 1.31)) / (originalTop - 1.31),
  };
}
function rivets() {
  return [-1, 1].flatMap((s) =>
    [-8.12, -6.42, -4.72, -2.94].flatMap((x) =>
      Array.from({ length: 11 }, (_, i) =>
        tube(
          point(x, s * 1.31, 1.43 + i * 0.1),
          point(x, s * 1.328, 1.43 + i * 0.1),
          0.011,
          P8.greenLight,
        ),
      ),
    ),
  );
}

function entrySteps(s: number) {
  const rear = p8TenderDoorPoint(point(G81.tenderDoorEdge + 0.01)).x;
  const front = p8TenderDoorPoint(point(G81.tenderDoorEdge + 0.47)).x;
  const y = s * 1.42;
  return [
    ...[0.55, 0.88, 1.21].map((z) =>
      box(rear, y - 0.16, z, front - rear, 0.32, 0.04, P8.red),
    ),
    box(rear, s * 1.3 - 0.24, 1.31, front - rear, 0.48, 0.07, P8.red),
    ...[rear + 0.035, front - 0.035].map((x) =>
      tube(point(x, y, 0.51), point(x, y, 1.35), 0.024, P8.red),
    ),
  ];
}
