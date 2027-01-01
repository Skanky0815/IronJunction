import { lining as panelFrame } from './prussian-tank-lining';
import { CAB_FLOOR, paintedInside } from './cab-interior';
import { CAB_GLASS_ALPHA } from './p8-cab-front';
import { point, type Vec3 } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { G3, G3_CAB_HALF, G3_EAVE, g3Part, g3RoofHeight } from './g3-spec';
import { g3CabFront } from './g3-cab-front';

const WINDOWS = [
  [G3.cabRear + 0.12, G3.cabRear + 0.64],
  [G3.cabFront - 0.5, G3.cabFront - 0.16],
];
const SILL = 2.5;
const HEAD = 3.18;

export function g3Cab(windows = WINDOWS, roofRear = G3.roofRear) {
  return [
    ...[-1, 1].map((s) => g3Part(`cab-side:${s}`, side(s, windows))),
    g3Part('cab-front', g3CabFront()),
    g3Part('cab-roof', roof(roofRear)),
    g3Part('cab-roof-vent', lantern()),
    g3Part('cab-floor', floor()),
    g3Part('whistle', [
      tube(
        point(G3.cabFront + 0.12, 0.2, 3.0),
        point(G3.cabFront + 0.12, 0.2, 3.52),
        0.03,
        G3.brass,
      ),
      tube(
        point(G3.cabFront + 0.12, 0.2, 3.52),
        point(G3.cabFront + 0.12, 0.2, 3.7),
        0.06,
        G3.brass,
      ),
    ]),
  ];
}

function floor() {
  const from = G3.joint,
    length = G3.cabFront - from;
  return [
    ...[-1, 1].map((s) =>
      box(
        from,
        s * (G3_CAB_HALF - 0.02) - 0.02,
        G3.deckZ - 0.03,
        length,
        0.04,
        0.035,
        G3.red,
      ),
    ),
    box(
      from,
      -G3_CAB_HALF + 0.04,
      G3.deckZ - 0.03,
      length,
      G3_CAB_HALF * 2 - 0.08,
      0.04,
      CAB_FLOOR,
      'platformWood',
    ),
  ];
}

function cabPanel(s: number) {
  return panelFrame(
    G3.cabRear + 0.105,
    G3.cabFront - 0.105,
    s * (G3_CAB_HALF + 0.025),
    G3.deckZ + 0.11,
    SILL - 0.11,
  );
}
function side(s: number, windows: number[][]) {
  const [[a, b], [c, d]] = windows;
  const wall = (x0: number, x1: number, z0: number, z1: number) =>
    paintedInside(
      [box(x0, s * G3_CAB_HALF - 0.02, z0, x1 - x0, 0.04, z1 - z0, G3.green)],
      s > 0 ? 'yMin' : 'yMax',
    )[0];
  return [
    ...cabPanel(s),
    wall(G3.cabRear, G3.cabFront, G3.deckZ, SILL),
    wall(G3.cabRear, G3.cabFront, HEAD, G3_EAVE),
    wall(G3.cabRear, a, SILL, HEAD),
    wall(b, c, SILL, HEAD),
    wall(d, G3.cabFront, SILL, HEAD),
    ...windows.flatMap(([e, f]) => [pane(s, e, f), ...frame(s, e, f)]),
    box(
      G3.cabRear - 0.02,
      s * G3_CAB_HALF - 0.03,
      G3.deckZ,
      0.04,
      0.06,
      G3_EAVE - G3.deckZ,
      G3.green,
    ),
  ];
}

function pane(s: number, e: number, f: number) {
  const y = s * G3_CAB_HALF - 0.005;
  return {
    ...box(e, y, SILL, f - e, 0.01, HEAD - SILL, G3.glass),
    alpha: CAB_GLASS_ALPHA,
  };
}

function frame(s: number, e: number, f: number) {
  const y = s * (G3_CAB_HALF + 0.026) - 0.006;
  return [
    ...[e - 0.03, f - 0.01].map((x) =>
      box(x, y, SILL - 0.03, 0.04, 0.012, HEAD - SILL + 0.06, G3.greenLight),
    ),
    ...[SILL - 0.03, HEAD - 0.01].map((z) =>
      box(e - 0.03, y, z, f - e + 0.06, 0.012, 0.04, G3.greenLight),
    ),
  ];
}

export function roof(rear = G3.roofRear) {
  const steps = 10,
    half = G3_CAB_HALF + 0.06,
    front = G3.cabFront + 0.06;
  return Array.from({ length: steps }, (_, i) => {
    const a = -half + (i * 2 * half) / steps,
      b = a + (2 * half) / steps;
    const p = (x: number, y: number): Vec3 =>
      point(
        x,
        y,
        g3RoofHeight(Math.min(Math.abs(y), G3_CAB_HALF) * Math.sign(y)),
      );
    const quad = [p(rear, a), p(front, a), p(front, b), p(rear, b)];
    return [
      surface(quad, G3.roof),
      surface(
        [...quad].reverse().map((q) => ({ ...q, z: q.z - 0.02 })),
        G3.roof,
      ),
    ];
  }).flat();
}

function lantern() {
  const from = G3.cabFront - 0.95;
  return [
    box(from, -0.32, g3RoofHeight(0) - 0.04, 0.9, 0.64, 0.16, G3.black),
    box(from - 0.04, -0.37, g3RoofHeight(0) + 0.12, 0.98, 0.74, 0.04, G3.black),
  ];
}
