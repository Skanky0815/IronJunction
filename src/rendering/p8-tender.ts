import { g81TenderDoors } from './g81-tender-door';
import { g81TenderLining } from './g81-tender-lining';
import { g81WaterHatch, G81_WATER_HATCH } from './g81-water-hatch';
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
    p8Part(
      'tender-tank',
      [
        box(-8.25, -1.3, 1.31, 5.47, 2.6, 1.31, P8.green),
        box(-8.28, -1.34, 2.62, 5.53, 2.68, 0.06, P8.green),
      ],
      'tender',
    ),
    p8Part('tender-bunker', bunker(), 'tender'),
    p8Part('tender-coal', coal(), 'tender'),
    ...p8Component(g81WaterHatch(), p8TenderPoint, 'tender'),
    ...p8Component(g81TenderDoors(), p8TenderPoint, 'tender'),
    ...p8Component(
      [p8Part('tender-lining', g81TenderLining())],
      bunkerLiningPoint,
      'tender',
    ),
    ...p8Component(
      [p8Part('tender-rear', g81TenderRear())],
      p8TenderPoint,
      'tender',
    ),
    p8Part('tender-rivets', rivets(), 'tender'),
    p8Part('tender-details', details(), 'tender'),
  ];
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
        P8.green,
      ),
      tube(
        point(-7.36, s * 1.2, 3.015),
        point(P8.bunkerFront, s * 1.2, 3.015),
        0.026,
        P8.greenLight,
      ),
    ]),
    box(-7.4, -1.2, 2.68, 0.065, 2.4, 0.335, P8.green),
    box(P8.bunkerFront - 0.04, -1.2, 2.68, 0.06, 2.4, 0.225, P8.green),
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
          h(a, b),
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
      box(-2.78, s * 0.93 - 0.035, 1.31, 0.06, 0.5, 1.02, P8.green),
      tube(
        point(-2.75, s * 1.21, 1.35),
        point(-2.75, s * 1.21, 2.7),
        0.023,
        P8.green,
      ),
      ...[0.55, 0.88, 1.21].map((z) =>
        box(-2.77, s * 1.31 - 0.16, z, 0.39, 0.32, 0.04, P8.red),
      ),
      ...[0.62, 0.96].map((z) =>
        box(-8.52, s * 1.29 - 0.15, z, 0.28, 0.3, 0.04, P8.red),
      ),
      tube(
        point(-8.27, s * 1.15, 1.35),
        point(-8.27, s * 1.15, 2.75),
        0.023,
        P8.green,
      ),
    ]),
    box(-8.46, -0.36, 1.32, 0.2, 0.72, 0.3, P8.green),
    box(-2.79, -0.45, 1.34, 0.63, 0.9, 0.045, P8.black),
  ];
}

export const p8TenderPoint = (p: ReturnType<typeof point>) =>
  point(
    -8.25 + ((p.x - G81.tenderTankRear) * 5.47) / (-3.16 - G81.tenderTankRear),
    p.y,
    1.31 + ((p.z - 1.23) * 1.37) / 1.27,
  );
export function raiseTenderPoint(p: ReturnType<typeof point>) {
  const weight = Math.max(0, Math.min(1, (p.z - 1.31) / 1.37));
  return { ...p, z: p.z + weight * P8.tenderRise };
}
export const P8_WATER_HATCH = raiseTenderPoint(p8TenderPoint(G81_WATER_HATCH));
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

function bunkerLiningPoint(p: ReturnType<typeof point>) {
  const q = p8TenderPoint(p);
  return q.z > 2.7
    ? {
        ...q,
        z: 2.68 + (q.z - 2.68) / 2,
        x:
          P8.bunkerRear +
          ((q.x - P8.bunkerRear) * (P8.bunkerFront - P8.bunkerRear)) / 4.55,
      }
    : q;
}
