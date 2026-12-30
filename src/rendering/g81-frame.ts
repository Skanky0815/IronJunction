import { driverAngle, driverRadius } from '../shared/g9-geometry';
import { sideBoards } from './loco-running-boards';
import { g81TenderChassis } from './g81-tender-chassis';
import { g81Couplings } from './g81-couplings';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { G81, g81Part } from './g81-spec';
import { g81Wheel } from './g81-wheel';

export const DECK_FRONT = G81.front + 0.08;
const DECK_HALF = 1.36;
const DECK_STEP = 7.85;
export const PLATFORM_TOP = 1.18;
export function g81Frame(
  rotation = 0,
  axles = G81.axles,
  offset = 0,
  cab = -0.18,
) {
  const radius = driverRadius(axles[0], G81.radius);
  return [
    g81Part('engine-frame', engineFrame(axles, -2.45 + offset, cab)),
    g81Part('front-lamp-sheet', frontLampSheet()),
    ...axles.flatMap((x) =>
      [-1, 1].flatMap((side) =>
        g81Wheel(x, radius, side, true, driverAngle(axles, side, rotation)),
      ),
    ),
    ...axles.map((x) => g81Part(`axle:${x}`, [axle(x, radius)])),
    g81Part('front-buffer-beam', endBeam(G81.front, 1)),
    ...g81Couplings(),
    g81Part('tender-frame', g81TenderChassis(), 'tender'),
    ...tenderWheels((rotation * radius) / G81.radius),
    g81Part('rear-buffer-beam', endBeam(G81.rear, -1), 'tender'),
    g81Part('drawbar', [
      tube(point(-2.6, 0, 1.04), point(-2.15, 0, 1.04), 0.07, G81.black),
    ]),
  ];
}
function engineFrame(axles: number[], rear: number, cab: number) {
  return [
    ...[-1, 1].flatMap((s) => [
      ...frameCheek(s, rear),
      box(
        cab,
        s > 0 ? DECK_HALF - 0.32 : -DECK_HALF,
        G81.deckZ,
        DECK_STEP - cab,
        0.32,
        0.055,
        G81.red,
      ),
      ...axles.map((x) =>
        box(x - 0.44, s > 0 ? 0.5 : -0.68, 1.05, 0.88, 0.18, 0.12, G81.darkRed),
      ),
    ]),
    ...runningBoards(cab),
    box(rear, -1.23, G81.cabFloorZ - 0.125, cab - rear, 2.46, 0.09, G81.red),
    ...frontPlatform(),
  ];
}
export function endBeam(x: number, end: number, height = 0.28) {
  return [
    box(x - 0.08, -1.35, 0.9, 0.16, 2.7, height, G81.red),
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

function frameCheek(side: number, rear: number) {
  return [
    [rear, -0.25, 0.9, G81.cabFloorZ - 0.035],
    [-0.25, 7.85, 0.57, 1.5],
    [7.85, G81.front, 0.9, 1.11],
  ].map(([a, b, base, top]) =>
    box(a, side * 0.57 - 0.065, base, b - a, 0.13, top - base, G81.red),
  );
}

export function tenderWheels(rotation: number, includeRim = true) {
  const phase = (rotation * G81.radius) / G81.tenderRadius;
  const pair = [-1, 1].flatMap((side) =>
    g81Wheel(0, G81.tenderRadius, side, false, phase, includeRim),
  );
  return G81.tenderAxles.flatMap((x) =>
    pair.map((w) => ({
      ...w,
      origin: point(x),
      parent: 'g81:tender',
      id: w.id.replace(':wheel:0:', ':wheel:' + x + ':'),
    })),
  );
}

function frontLampSheet() {
  const top = G81.deckZ + 0.07;
  return [
    box(
      DECK_STEP,
      -DECK_HALF,
      PLATFORM_TOP,
      0.025,
      2 * DECK_HALF,
      top - PLATFORM_TOP,
      G81.black,
    ),
  ];
}
function frontPlatform() {
  const length = DECK_FRONT - DECK_STEP;
  return [
    {
      ...box(
        DECK_STEP,
        -DECK_HALF,
        PLATFORM_TOP - 0.06,
        length,
        2 * DECK_HALF,
        0.06,
        G81.black,
      ),
      faceStyles: { xMax: { color: G81.red } },
    },
    ...[-1, 1].map((s) =>
      box(
        DECK_STEP,
        s > 0 ? DECK_HALF - 0.03 : -DECK_HALF,
        PLATFORM_TOP - 0.07,
        length,
        0.03,
        0.07,
        G81.red,
      ),
    ),
  ];
}

function runningBoards(cab: number) {
  return sideBoards(
    box(
      cab,
      -DECK_HALF,
      G81.deckZ + 0.055,
      DECK_STEP - cab,
      2 * DECK_HALF,
      0.015,
      G81.black,
    ),
    0.57,
  );
}

function axle(x: number, radius: number) {
  return tube(
    point(x, -0.83, radius),
    point(x, 0.83, radius),
    0.09,
    G81.darkRed,
  );
}
