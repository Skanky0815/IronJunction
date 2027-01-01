import { piercedPlate } from './g81-tender-frame-plates';
import { point, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { G3, g3Part } from './g3-spec';
import { axles, g3Wheels } from './g3-wheels';

export const G3_TENDER_BOTTOM = 1.19;
const FRAME_Y = 1.08;
const FRONT = G3.tenderFront - 0.08;

export function g3TenderChassis(rotation = 0, xs = G3.tenderAxles): Part[] {
  return [
    ...[-1, 1].map((s) => g3Part(`tender-frame:${s}`, plate(s, xs), 'tender')),
    g3Part('tender-axles', axles(xs, G3.tenderRadius, 1.18), 'tender'),
    g3Part(
      'tender-springs',
      [-1, 1].flatMap((s) => springs(s, xs)),
      'tender',
    ),
    g3Part(
      'tender-brakes',
      [-1, 1].flatMap((s) => brakes(s, xs)),
      'tender',
    ),
    g3Part('tender-front-beam', frontBeam(), 'tender'),
    ...g3Wheels(xs, G3.tenderRadius, 'tender', false, rotation),
  ];
}

function plate(s: number, xs: number[]) {
  const y = s * FRAME_Y - 0.03,
    from = G3.rear,
    length = FRONT - from;
  return [
    box(from, y, 0.99, length, 0.06, G3_TENDER_BOTTOM - 0.99, G3.red),
    ...xs
      .slice(1)
      .flatMap((x, i) =>
        piercedPlate(xs[i] + 0.34, x - 0.34, s * FRAME_Y, 0.21),
      ),
    box(from, y, 0.8, xs[0] - 0.34 - from, 0.06, 0.19, G3.red),
    box(
      xs[xs.length - 1] + 0.34,
      y,
      0.8,
      FRONT - xs[xs.length - 1] - 0.34,
      0.06,
      0.19,
      G3.red,
    ),
    ...xs.flatMap((x) => [
      box(x - 0.34, y, 0.5, 0.06, 0.06, 0.49, G3.red),
      box(x + 0.28, y, 0.5, 0.06, 0.06, 0.49, G3.red),
    ]),
    box(from, s * (FRAME_Y + 0.03) - 0.02, 0.8, length, 0.04, 0.05, G3.darkRed),
  ];
}

function springs(s: number, xs: number[]) {
  const y = s * (FRAME_Y + 0.1);
  return xs.flatMap((x) => [
    ...bearing(x, s, y),
    ...[0, 1, 2, 3].map((i) =>
      box(
        x - 0.55 + i * 0.07,
        y - 0.05,
        0.72 + i * 0.035,
        1.1 - i * 0.14,
        0.1,
        0.035,
        G3.darkRed,
      ),
    ),
    ...[-0.55, 0.55].map((dx) =>
      tube(
        point(x + dx, y, 0.72),
        point(x + dx * 1.08, y, 0.95),
        0.018,
        G3.black,
      ),
    ),
  ]);
}

function brakes(s: number, xs: number[]) {
  const y = s * 0.78,
    r = G3.tenderRadius;
  return [
    ...xs.flatMap((x) =>
      [-1, 1].map((d) =>
        box(
          x + d * (r + 0.02) - (d < 0 ? 0.08 : 0),
          y - 0.06,
          r - 0.18,
          0.08,
          0.12,
          0.36,
          G3.darkRed,
        ),
      ),
    ),
    tube(
      point(xs[0] - r - 0.06, y, 0.4),
      point(xs[xs.length - 1] + r + 0.06, y, 0.4),
      0.02,
      G3.darkRed,
    ),
  ];
}

function frontBeam() {
  return [
    {
      ...box(
        FRONT - 0.08,
        -1.2,
        0.85,
        0.16,
        2.4,
        G3_TENDER_BOTTOM - 0.85,
        G3.red,
      ),
      faceStyles: { zMax: { color: G3.black } },
    },
    tube(point(FRONT, 0, 1.0), point(G3.joint + 0.2, 0, 1.0), 0.05, G3.black),
    ...[-0.7, 0.7].map((y) =>
      tube(point(FRONT, y, 1.0), point(FRONT + 0.12, y, 1.0), 0.08, G3.black),
    ),
  ];
}
function bearing(x: number, s: number, y: number) {
  return [
    box(x - 0.17, y - 0.07, 0.34, 0.34, 0.14, 0.38, G3.darkRed),
    tube(
      point(x, y, G3.tenderRadius),
      point(x, y + s * 0.104, G3.tenderRadius),
      0.105,
      G3.red,
    ),
    box(x - 0.34, s * FRAME_Y - 0.04, 0.31, 0.68, 0.09, 0.055, G3.red),
    box(x - 0.34, s * FRAME_Y - 0.03, 0.36, 0.06, 0.06, 0.14, G3.red),
    box(x + 0.28, s * FRAME_Y - 0.03, 0.36, 0.06, 0.06, 0.14, G3.red),
  ];
}
