import { g81TenderChassis } from './g81-tender-chassis';
import { g81Couplings } from './g81-couplings';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { G81, g81Part } from './g81-spec';
import { g81Wheel } from './g81-wheel';
export function g81Frame(rotation = 0) {
  return [
    g81Part('engine-frame', engineFrame()),
    g81Part('front-lamp-sheet', frontLampSheet()),
    ...G81.axles.flatMap((x) =>
      [-1, 1].flatMap((side) => g81Wheel(x, G81.radius, side, true, rotation)),
    ),
    ...G81.axles.map((x) =>
      g81Part(`axle:${x}`, [
        tube(point(x, -0.83, 0.675), point(x, 0.83, 0.675), 0.09, G81.darkRed),
      ]),
    ),
    g81Part('front-buffer-beam', endBeam(G81.front, 1)),
    ...g81Couplings(),
    g81Part('tender-frame', g81TenderChassis(), 'tender'),
    ...tenderWheels(rotation),
    g81Part('rear-buffer-beam', endBeam(G81.rear, -1), 'tender'),
    g81Part('drawbar', [
      tube(point(-2.6, 0, 1.04), point(-2.15, 0, 1.04), 0.07, G81.black),
    ]),
  ];
}
function engineFrame() {
  return [
    ...[-1, 1].flatMap((s) => [
      ...frameCheek(s),
      box(-0.18, s * 1.14 - 0.16, G81.deckZ, 8.03, 0.32, 0.055, G81.red),
      ...G81.axles.map((x) =>
        box(x - 0.44, s > 0 ? 0.5 : -0.68, 1.05, 0.88, 0.18, 0.12, G81.darkRed),
      ),
    ]),
    box(-0.18, -1.3, G81.deckZ + 0.055, 8.03, 2.6, 0.015, G81.black),
    box(-2.45, -1.23, G81.cabFloorZ - 0.125, 2.27, 2.46, 0.09, G81.red),
    box(7.85, -1.24, 1.11, 0.66, 2.48, 0.06, G81.black),
  ];
}
function endBeam(x: number, end: number) {
  return [
    box(x - 0.08, -1.35, 0.9, 0.16, 2.7, 0.28, G81.red),
    ...buffers(x, end),
  ];
}
function buffers(x: number, end: number) {
  return [-1, 1].flatMap((s) => [
    tube(
      point(x, s * 0.875, 1.04),
      point(x + end * 0.47, s * 0.875, 1.04),
      0.105,
      G81.red,
    ),
    tube(
      point(x + end * 0.38, s * 0.875, 1.04),
      point(x + end * 0.61, s * 0.875, 1.04),
      0.06,
      G81.black,
    ),
    tube(
      point(x + end * 0.6, s * 0.875, 1.04),
      point(x + end * 0.65, s * 0.875, 1.04),
      0.23,
      G81.black,
    ),
  ]);
}

function frameCheek(side: number) {
  return [
    [-2.45, -0.25, 0.9, G81.cabFloorZ - 0.035],
    [-0.25, 7.85, 0.57, 1.5],
    [7.85, G81.front, 0.9, 1.11],
  ].map(([a, b, base, top]) =>
    box(a, side * 0.57 - 0.065, base, b - a, 0.13, top - base, G81.red),
  );
}

function tenderWheels(rotation: number) {
  return [
    ...G81.tenderAxles.flatMap((x) =>
      [-1, 1].flatMap((side) =>
        g81Wheel(
          x,
          G81.tenderRadius,
          side,
          false,
          (rotation * G81.radius) / G81.tenderRadius,
        ).map((p) => ({
          ...p,
          parent: 'g81:tender',
        })),
      ),
    ),
  ];
}

function frontLampSheet() {
  const top = G81.deckZ + 0.07;
  return [
    box(8.12, -1.24, 1.17, 0.025, 2.48, top - 1.17, G81.black),
    box(7.85, -1.24, top - 0.025, 0.295, 2.48, 0.025, G81.black),
  ];
}
