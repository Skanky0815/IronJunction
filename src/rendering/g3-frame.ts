import { sidePrism } from './g3-shapes';
import { wagonCoupling } from './goods-wagon-coupling';
import { point, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { G3, g3Radius, type G3Region, G3_EL_TENDER, g3Part } from './g3-spec';
import { axles, g3Wheels } from './g3-wheels';
import { g3RunningBoard } from './g3-running-board';
import { g3TenderChassis } from './g3-tender-chassis';
import { lampShapes } from './loco-lamp-shapes';
import { G3_LAMP_Z } from './g3-anchors';

export function g3Frame(rotation = 0, region: G3Region = 'preussen'): Part[] {
  const radius = g3Radius(region);
  return [
    ...g3EngineFrame(radius),
    ...g3Wheels(G3.axles, radius, 'engine', true, rotation),
    ...g3TenderChassis(
      (rotation * radius) / G3.tenderRadius,
      region === 'elsass' ? G3_EL_TENDER : undefined,
    ),
    ...[-1, 1].flatMap((end) => ends(end)),
  ];
}

export function g3EngineFrame(
  radius: number,
  xs = G3.axles,
  edgeHeight?: number,
  boards = g3RunningBoard(xs, edgeHeight),
) {
  return [
    ...[-1, 1].map((s) => g3Part(`frame-plate:${s}`, plate(s, xs))),
    g3Part('frame-crossmembers', crossmembers()),
    g3Part('driving-axles', axles(xs, radius)),
    g3Part(
      'axle-boxes',
      xs.flatMap((x) => axleBoxes(x, radius)),
    ),
    g3Part('cab-handles', [-1, 1].map(grabHandle)),
    g3Part('drawbar-beam', drawbarBeam()),
    g3Part('rail-guards', railGuards()),
    ...boards,
  ];
}
function plate(s: number, xs: number[]) {
  const y = s * 0.57 - 0.07,
    from = G3.frameRear,
    to = G3.cylinderRear - 0.05;
  const gaps = xs.map((x) => [x - 0.3, x + 0.3]);
  const lower = [from, ...gaps.flat(), to];
  return [
    box(from, y, 0.86, to - from, 0.14, G3.deckZ - 0.86, G3.red),
    ...cabSupport(s, xs[0]),
    ...Array.from({ length: lower.length / 2 }, (_, i) => {
      const a = lower[i * 2],
        b = lower[i * 2 + 1];
      if (!i) return box(a, y, 0.74, b - a, 0.14, 0.12, G3.red);
      return box(a, y, 0.42, b - a, 0.14, 0.44, G3.red);
    }),
  ];
}

function cabSupport(s: number, x: number) {
  const rear = G3.frameRear,
    front = x - 0.3,
    y = s * 0.57;
  const at = (x: number, z: number) => point(x, y + s * 0.08, z);
  return [
    ...sidePrism(
      [
        [rear, 0.74],
        [rear + 0.18, 0.61],
        [front - 0.28, 0.42],
        [front, 0.42],
        [front, 0.74],
      ],
      y + 0.07,
      y - 0.07,
      G3.red,
    ),
    tube(at(rear + 0.15, 0.66), at(front - 0.14, 0.47), 0.033, G3.darkRed),
    tube(at(front - 0.14, 0.47), at(0.23, 0.94), 0.03, G3.darkRed),
    box(G3.joint + 0.04, y - 0.055, 1.025, rear - G3.joint, 0.11, 0.13, G3.red),
    tube(at(G3.joint + 0.12, 1.055), at(rear, 0.83), 0.05, G3.red),
    box(rear - 0.07, y - 0.11, 0.69, 0.14, 0.22, 0.38, G3.darkRed),
    ...[rear + 0.14, 0.42, front - 0.1].map((x) =>
      tube(at(x, 0.83), point(x, y + s * 0.049, 0.83), 0.034, G3.darkRed),
    ),
  ];
}
function crossmembers() {
  return [G3.frameRear + 0.07, 2.2, 3.85, G3.cylinderRear - 0.12].map((x) =>
    box(x - 0.07, -0.5, 0.8, 0.14, 1.0, 0.36, G3.red),
  );
}

function axleBoxes(x: number, radius: number) {
  return [-1, 1].flatMap((s) => [
    box(x - 0.17, s * 0.57 - 0.09, radius - 0.24, 0.34, 0.18, 0.46, G3.darkRed),
    box(x - 0.45, s * 0.57 - 0.08, 0.98, 0.9, 0.16, 0.08, G3.darkRed),
    box(x - 0.45, s * 0.57 - 0.08, 1.06, 0.9, 0.16, 0.05, G3.darkRed),
  ]);
}

function grabHandle(s: number) {
  return tube(
    point(G3.cabRear + 0.04, s * 1.36, 1.5),
    point(G3.cabRear + 0.04, s * 1.36, 3.0),
    0.02,
    G3.brass,
  );
}

function drawbarBeam() {
  const from = G3.joint + 0.02;
  return [box(from, -0.3, 0.88, G3.frameRear - from, 0.6, 0.27, G3.black)];
}

function railGuards() {
  const x = G3.cylinderFront + 0.25;
  return [-1, 1].flatMap((s) => [
    box(x - 0.035, s * 0.78 - 0.08, 0.17, 0.07, 0.16, 0.82, G3.red),
    box(x - 0.035, s * 0.78 - 0.1, 0.17, 0.15, 0.2, 0.055, G3.red),
    tube(
      point(x, s * 0.78, 0.95),
      point(G3.front - 0.08, s * 0.78, G3.bufferZ - 0.05),
      0.035,
      G3.red,
    ),
  ]);
}

export function ends(
  end: number,
  beam?: number,
  reach?: number,
  lamps = lampShapes,
  plateTop?: number,
): Part[] {
  const x = beam ?? (end > 0 ? G3.front : G3.rear),
    parent = end > 0 ? 'engine' : 'tender',
    buffer = reach ?? (end > 0 ? 0.65 : 0.62);
  return [
    g3Part(`buffer-beam:${end}`, endBeam(x, end, buffer, plateTop), parent),
    g3Part(`coupling:${end}`, wagonCoupling(), parent, point(x)),
    g3Part(`lamps:${end}`, lamps(x, G3_LAMP_Z - 0.37), parent),
  ];
}

function endBeam(x: number, end: number, buffer: number, plateTop?: number) {
  const z = G3.bufferZ;
  return [
    plateTop !== undefined
      ? box(x + 0.035, -1.35, 0.79, 0.045, 2.7, plateTop - 0.79, G3.red)
      : {
          ...box(x - 0.08, -1.35, z - 0.14, 0.16, 2.7, 0.28, G3.red),
          faceStyles: { zMax: { color: G3.black } },
        },
    ...[-1, 1].flatMap((s) => bufferShapes(x, s * 0.875, end, buffer)),
  ];
}

function bufferShapes(x: number, y: number, end: number, buffer: number) {
  const z = G3.bufferZ,
    at = (d: number) => point(x + end * d, y, z);
  return [
    box(
      x + (end > 0 ? 0.08 : -0.12),
      y - 0.13,
      z - 0.13,
      0.04,
      0.26,
      0.26,
      G3.red,
    ),
    tube(at(0), at(buffer - 0.25), 0.09, G3.red),
    tube(at(buffer - 0.27), at(buffer - 0.04), 0.06, G3.black),
    tube(at(buffer - 0.05), at(buffer), 0.2, G3.black),
  ];
}
