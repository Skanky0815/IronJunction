import { point, type Vec3 } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { brakeCabGlass, brakeCabInterior } from './brake-cab-interior';
import { PFW as G, PFW_IRON, pfwPart as part } from './pfw-spec';
import { PFW_LANTERN } from './pfw-roof-profile';

const C0 = G.bodyFront,
  C1 = G.cabFront,
  W = PFW_LANTERN.half,
  EAVES = 3.95,
  SEAT = 2.2,
  WOOD = 0x86523e,
  ROWS = 12,
  GLASS = { bottom: 2.95, top: 3.55 };
const ROW = (EAVES - SEAT) / ROWS;
const roofZ = (y: number) => EAVES + 0.16 * (1 - (y / (W + 0.08)) ** 2);
const rowZ = (i: number) => SEAT + i * ROW;
const glazed = (z: number) => z + ROW > GLASS.bottom && z < GLASS.top;

export function pfwCab() {
  return [
    part('cab', [
      box(C0, -W, SEAT - 0.1, C1 - C0, W * 2, 0.1, 0x746044, 'timber'),
      ...[-1, 1].flatMap(side),
      ...end(),
      ...[C0 - 0.01, C1 + 0.01].flatMap(gable),
    ]),
    part('cab-roof', roof()),
    part('cab-stand', stand()),
    ...[-1, 1].map((s) => part('cab-ladder:' + s, ladder(s))),
    brakeCabInterior(
      'pfw:brake-cab-interior',
      'pfw',
      point(C0 + 0.38, 0, SEAT),
    ),
  ];
}
const cabWood = (
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  h: number,
  color = WOOD,
) => box(x, y, z, w, d, h, color, 'wagonCabWood');
const iron = (a: Vec3, b: Vec3, r = 0.018, color = 0x343d33) =>
  tube(a, b, r, color);
const LENGTH = C1 - C0,
  PANE = GLASS.top - GLASS.bottom;
const SASH = 0x5a3526;
const WINDOW = { from: C0 + 0.17, to: C1 - 0.17, half: 0.22 };
function spans(z: number, a: number, b: number, from: number, to: number) {
  return glazed(z)
    ? [
        [a, from],
        [to, b],
      ]
    : [[a, b]];
}
function side(s: number) {
  const y = s * W - 0.035;
  return [
    ...Array.from({ length: ROWS }, (_, i) => rowZ(i)).flatMap((z) =>
      spans(z, C0, C1, WINDOW.from, WINDOW.to).map(([a, b]) =>
        cabWood(a, y, z + 0.005, b - a, 0.07, ROW - 0.01),
      ),
    ),
    ...brakeCabGlass(
      point(WINDOW.from, s * W, GLASS.bottom),
      WINDOW.to - WINDOW.from,
      PANE,
      'y',
    ),
    ...sideSash(y + s * 0.045),
    ...doorFrame(y + s * 0.04),
    ...sideIron(s),
  ];
}
function sideIron(s: number) {
  return [
    ...[C0 - 0.02, C1 - 0.04].map((x) =>
      box(
        x,
        s * W - 0.03,
        SEAT - 0.1,
        0.06,
        0.06,
        EAVES - SEAT + 0.1,
        PFW_IRON,
      ),
    ),
    iron(
      point(C1 - 0.12, s * (W + 0.06), 2.5),
      point(C1 - 0.12, s * (W + 0.06), 3.1),
      0.015,
    ),
  ];
}
function sideSash(y: number) {
  const { from, to } = WINDOW,
    mid = (from + to) / 2;
  return [
    ...[from - 0.04, to].map((x) =>
      cabWood(x, y, GLASS.bottom - 0.04, 0.04, 0.04, PANE + 0.08, SASH),
    ),
    ...[GLASS.bottom - 0.04, GLASS.top].map((z) =>
      cabWood(from, y, z, to - from, 0.04, 0.04, SASH),
    ),
    cabWood(mid - 0.012, y, GLASS.bottom, 0.024, 0.03, PANE, SASH),
  ];
}
function doorFrame(y: number) {
  return [
    ...[C0 + 0.05, C1 - 0.1].map((x) =>
      cabWood(x, y, SEAT, 0.05, 0.04, EAVES - SEAT - 0.06, 0x704232),
    ),
    ...[SEAT, EAVES - 0.1].map((z) =>
      cabWood(C0 + 0.05, y, z, LENGTH - 0.1, 0.04, 0.05, 0x704232),
    ),
  ];
}
function end() {
  const g = WINDOW.half,
    x = C1 - 0.07;
  return [
    ...Array.from({ length: ROWS }, (_, i) => rowZ(i)).flatMap((z) =>
      spans(z, -W, W, -g, g).map(([a, b]) =>
        cabWood(x, a, z + 0.005, 0.07, b - a, ROW - 0.01),
      ),
    ),
    ...brakeCabGlass(point(C1, -g, GLASS.bottom), g * 2, PANE, 'x'),
    ...[-g - 0.04, g].map((y) =>
      cabWood(C1, y, GLASS.bottom - 0.04, 0.04, 0.04, PANE + 0.08, SASH),
    ),
    ...[GLASS.bottom - 0.04, GLASS.top].map((z) =>
      cabWood(C1, -g, z, 0.04, g * 2, 0.04, SASH),
    ),
    cabWood(C1, -0.012, GLASS.bottom, 0.03, 0.024, PANE, SASH),
  ];
}
function stand() {
  const frameEnd = G.frameFront;
  return [
    box(C0, -1.1, G.floor - 0.08, frameEnd - C0, 2.2, 0.06, 0x4c5041),
    ...[-1, 1].flatMap((s) => [
      ...[C0 + 0.06, frameEnd - 0.06].map((x) =>
        iron(
          point(x, s * (W - 0.06), G.floor - 0.02),
          point(x, s * (W - 0.06), SEAT - 0.1),
          0.035,
          0x3e4638,
        ),
      ),
      iron(
        point(frameEnd - 0.06, s * (W - 0.06), 1.1),
        point(C1 - 0.06, s * (W - 0.06), SEAT - 0.1),
        0.03,
        0x3e4638,
      ),
    ]),
  ];
}
function gable(x: number) {
  const n = 10;
  const pts = [
    point(x, -W, EAVES),
    point(x, W, EAVES),
    ...Array.from({ length: n + 1 }, (_, i) => {
      const y = W - (i * W * 2) / n;
      return point(x, y, roofZ(y) - 0.01);
    }),
  ];
  return [pts, [...pts].reverse()].map((p) =>
    surface(p, 0x734936, 'wagonCabWood'),
  );
}
function roof() {
  const half = W + 0.08,
    n = 8;
  return Array.from({ length: n }, (_, i) => {
    const y = -half + (i * 2 * half) / n,
      next = -half + ((i + 1) * 2 * half) / n;
    return surface(
      [
        point(C0 - 0.04, y, roofZ(y)),
        point(C1 + 0.06, y, roofZ(y)),
        point(C1 + 0.06, next, roofZ(next)),
        point(C0 - 0.04, next, roofZ(next)),
      ],
      0x89938f,
      'wagonRoof',
    );
  });
}
function ladder(s: number) {
  const foot = (t: number) => s * (1.36 + (W + 0.1 - 1.36) * t),
    z = (t: number) => G.floor + (SEAT - G.floor) * t,
    xs = [C0 + 0.07, C0 + 0.42];
  return [
    ...xs.map((x) =>
      iron(
        point(x, foot(0), G.floor - 0.06),
        point(x, foot(1), SEAT + 0.05),
        0.022,
      ),
    ),
    ...[0.2, 0.45, 0.7, 0.95].map((t) =>
      box(
        xs[0],
        foot(t) - 0.05,
        z(t) - 0.02,
        xs[1] - xs[0],
        0.1,
        0.04,
        0x4c5546,
      ),
    ),
    ...handrails(s),
  ];
}
function handrails(s: number) {
  const z = 2.95;
  return [
    iron(
      point(C0 + 0.04, s * (W + 0.05), z),
      point(G.bodyFront - 0.02, s * 1.28, z),
      0.016,
    ),
    iron(
      point(G.bodyFront - 0.02, s * 1.28, z),
      point(G.bodyFront + 0.03, s * 1.28, z),
      0.012,
    ),
    ...[C0 + 0.04, C1 + 0.02].map((x) =>
      iron(
        point(x, s * (W + 0.05), SEAT),
        point(x, s * (W + 0.05), 3.4),
        0.016,
      ),
    ),
  ];
}
