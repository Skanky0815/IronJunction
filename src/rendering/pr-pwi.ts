import { prLocal } from '../shared/pr-local';
import { pane } from './bay-express';
import { parcel } from './cargo-parcel';
import { EXPRESS } from './express-coach-spec';
import { point as p, type Part } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { barrel, gable } from './pw3-roof';
import { WAGON_GLASS, sideWallWithOpening } from './wagon-glass';
const { half, length, lamps } = prLocal.prPwi99;
export const pwiRear = length / 2 - 0.73;
const cab = 1.55,
  iron = 0x262525,
  trim = 0x492c25,
  oak = 0xb88b53;
export const pwiPaint = 0x79463a;
const part = (id: string, shapes: Part['shapes']): Part => ({
  id: 'local:pwi:' + id,
  parent: 'local',
  origin: p(),
  shapes,
});
const windows = [
  [-4.1, 0.51, 1.94, 2.96],
  [-2.35, 0.92, 2.49, 3.01],
  [0.84, 0.92, 2.49, 3.01],
  [2.98, 0.45, 2.65, 3.5],
];
function sections(s: number) {
  const y = s * 1.51 - 0.04;
  return [
    [-pwiRear, cab, 3.35],
    [cab, half, 3.64],
  ].flatMap(([from, to, top]) =>
    sideWallWithOpening(
      {
        from,
        to,
        at: y,
        depth: 0.08,
        bottom: 1.13,
        top,
        color: pwiPaint,
        material: 'coachPaint',
      },
      openings(from, to),
    ),
  );
}
function loader(s: number, x: number): Part {
  const y = s * 1.63;
  const shapes = [
    ...sideWallWithOpening(
      {
        from: x - 0.62,
        to: x + 0.62,
        at: y - 0.035,
        depth: 0.07,
        bottom: 1.16,
        top: 3.13,
        color: pwiPaint,
        material: 'coachPaint',
      },
      { from: x - 0.46, to: x + 0.46, bottom: 2.49, top: 3.01 },
    ),
    ...pane(x, 0.92, s * 1.665, 2.49, 3.01, false, oak),
    ...[-0.27, -0.09, 0.09, 0.27].map((d) =>
      box(x + d - 0.01, s * 1.677 - 0.01, 2.52, 0.02, 0.02, 0.46, iron),
    ),
    box(x - 0.62, s * 1.68 - 0.017, 2.04, 1.24, 0.034, 0.047, trim),
    box(x + 0.51, s * 1.7 - 0.035, 1.68, 0.04, 0.07, 0.28, iron),
  ];
  return {
    ...part('slider', shapes),
    id: 'local:load:' + s + ':' + Math.sign(x),
  };
}
function side(s: number) {
  return part('side:' + s, [
    ...sections(s),
    ...windows
      .filter(([, w]) => w < 0.9)
      .flatMap(([x, w, b, t]) => pane(x, w, s * 1.55, b, t, false, oak)),
    ...trimBoard(s),
    ...ventGrate(s),
  ]);
}
function trimBoard(s: number) {
  const strip = (x: number, z: number, w: number, h: number) =>
    box(x, s * 1.565 - 0.017, z, w, 0.034, h, trim);
  return [
    ...[-4.73, -2.97, 1.55, 2.25, 2.65, 3.31, 3.99].map((x) =>
      strip(x, 1.14, 0.036, x >= cab ? 2.46 : 2.17),
    ),
    strip(-pwiRear, 1.14, half + pwiRear, 0.047),
    ...[
      [-pwiRear, -2.95],
      [-1.75, 0.24],
      [1.44, half],
    ].map(([a, b]) => strip(a, 2.04, b - a, 0.047)),
    ...[-4.47, -3.73, -1.73, 0.16, 1.46].map((x) => strip(x, 1.15, 0.05, 2.08)),
    box(-4.24, s * 1.61 - 0.06, 3.13, 6.98, 0.12, 0.065, iron),
    strip(-4.47, 3.13, 0.78, 0.046),
    ...[-2.35, 0.84].flatMap((x) => [
      box(x - 0.68, s * 1.51 - 0.155, 0.91, 1.36, 0.31, 0.054, iron),
      ...[-0.51, 0.51].map((d) =>
        box(x + d - 0.025, s * 1.38 - 0.1, 0.96, 0.05, 0.2, 0.19, iron),
      ),
    ]),
  ];
}
function ventGrate(s: number) {
  return Array.from({ length: 5 }, (_, i) =>
    box(-3.59 + 0.112 * i, s * 1.558 - 0.01, 1.64, 0.064, 0.02, 0.265, iron),
  );
}
function endSteps() {
  const x = -pwiRear - 0.12;
  return part('steps', [
    ...[0.69, 1.17].map((y) => tube(p(x, y, 1.15), p(x, y, 3.36), 0.025, iron)),
    ...[1.22, 3.18].map((z) => box(x, 0.65, z, 0.14, 0.57, 0.045, iron)),
    ...Array.from({ length: 6 }, (_, i) =>
      box(x - 0.05, 0.65, 1.5 + i * 0.28, 0.18, 0.57, 0.035, iron),
    ),
    box(-pwiRear, -1.47, 3.14, 0.08, 2.94, 0.21, pwiPaint),
    box(half - 0.08, -1.47, 3.14, 0.08, 2.94, 0.5, pwiPaint),
  ]);
}
function room() {
  return part('room', [
    box(-pwiRear, -1.46, 1.2, half + pwiRear, 2.92, 0.034, 0x765844, 'timber'),
    ...[-1, 1].map((s) =>
      box(cab, s > 0 ? 0.36 : -1.47, 1.23, 0.06, 1.11, 2.12, pwiPaint),
    ),
    box(2.06, 0.62, 1.23, 1.56, 0.78, 0.84, 0x704830, 'timber'),
    box(2.01, 0.56, 2.07, 1.66, 0.9, 0.055, oak, 'timber'),
  ]);
}
export function pwiBody(loaded: boolean) {
  const parcels = part('cargo', [
    ...[-3.63, -2.75, -1.92].flatMap((x) => parcel(x, 0.59, 1.234)),
    ...parcel(-2.78, 0.62, 1.654, 0.52, 0.42, 0.31),
  ]);
  return [
    side(-1),
    side(1),
    endSteps(),
    room(),
    ...[-1, 1].flatMap((s) => [loader(s, -2.35), loader(s, 0.84)]),
    ...(loaded ? [{ ...parcels, id: 'local:parcels:pwi' }] : []),
  ];
}
function crown(y: number) {
  const u = (Math.abs(y) * 8) / 1.62;
  const i = Math.floor(u);
  return 4.36 - (0.72 * (i * i + (u - i) * (2 * i + 1))) / 64;
}
function canopyLip() {
  return Array.from({ length: 16 }, (_, i) =>
    archStrip(
      ((i - 8) * 1.62) / 8,
      ((i - 7) * 1.62) / 8,
      (y) => crown(y) - 0.045,
      crown,
      EXPRESS.roof,
      cab - 0.08,
    ),
  );
}
export const pwiSupport = crown(1.295) - 0.04;
const lookoutHeight = (y: number) => crown(y) - 0.183;
const sill = (y: number) => 3.735 - 0.25 * (y / 1.62) ** 2;
const base = () => 3.35;
function archStrip(
  a: number,
  b: number,
  low: (y: number) => number,
  high: (y: number) => number,
  color: number,
  x = cab,
) {
  return surface(
    [p(x, a, low(a)), p(x, b, low(b)), p(x, b, high(b)), p(x, a, high(a))],
    color,
  );
}
function lookoutSection(a: number, b: number) {
  return [
    archStrip(a, b, base, sill, pwiPaint),
    archStrip(a, b, lookoutHeight, crown, pwiPaint),
    {
      ...archStrip(a, b, sill, lookoutHeight, WAGON_GLASS, cab + 0.022),
      alpha: 0.32,
    },
    archStrip(a, b, (y) => sill(y) - 0.055, sill, pwiPaint, cab - 0.032),
    archStrip(
      a,
      b,
      lookoutHeight,
      (y) => lookoutHeight(y) + 0.055,
      pwiPaint,
      cab - 0.032,
    ),
  ];
}
function lookoutPane(center: number) {
  const edges = [-0.335, -0.2025, 0, 0.2025, 0.335].map((d) => center + d);
  return [
    ...edges.slice(1).flatMap((b, i) => lookoutSection(edges[i], b)),
    ...[-1, 1].flatMap((s) => {
      const y = center + s * 0.335;
      return [
        archStrip(y, center + s * 0.405, base, crown, pwiPaint),
        box(
          cab - 0.032,
          y - (s < 0 ? 0.048 : 0),
          sill(y) - 0.055,
          0.056,
          0.048,
          lookoutHeight(y) - sill(y) + 0.11,
          pwiPaint,
        ),
      ];
    }),
  ];
}
function lookout() {
  return [
    ...[-0.81, 0, 0.81].flatMap(lookoutPane),
    ...[-1, 1].flatMap((s) => [
      archStrip(s * 1.215, s * 1.4175, base, crown, pwiPaint),
      archStrip(s * 1.4175, s * 1.55, base, crown, pwiPaint),
      archStrip(s * 1.55, s * 1.62, () => 3.64, crown, pwiPaint),
      box(
        cab - 0.038,
        s * 0.405 - 0.012,
        3.59,
        0.046,
        0.024,
        crown(0.405) - 3.64,
        trim,
      ),
    ]),
  ];
}
function roofSkin(start: number, end: number, eaves: number, rise: number) {
  return barrel(start, end, eaves, rise, 1.62, EXPRESS.roof).map((shape) => ({
    ...shape,
    material: 'coachRoof' as const,
  }));
}
export function pwiRoof() {
  const sand = EXPRESS.roof;
  return part('canopy', [
    ...roofSkin(-4.84, cab, 3.35, 0.25),
    ...roofSkin(cab - 0.08, 4.96, 3.64, 0.72),
    gable(-pwiRear, 3.35, 0.25, -1, 1.61, pwiPaint),
    gable(half, 3.64, 0.712, 1, 1.61, pwiPaint),
    ...lookout(),
    ...canopyLip(),
    ...lamps.flatMap((x) => [
      tube(p(x, 0, 3.6), p(x, 0, 3.76), 0.045, sand),
      tube(p(x, 0, 3.73), p(x, 0, 3.78), 0.094, sand),
    ]),
    ...[-1, 1].flatMap((s) => [
      box(-4.84, s * 1.596 - 0.024, 3.3, 6.39, 0.048, 0.061, sand),
      box(cab - 0.08, s * 1.596 - 0.024, 3.59, 3.49, 0.048, 0.061, sand),
      box(half, s * 1.295 - 0.032, pwiSupport - 0.04, 0.87, 0.064, 0.04, iron),
    ]),
  ]);
}

function openings(from: number, to: number) {
  return windows
    .filter(([x]) => x > from && x < to)
    .map(([x, w, b, t]) =>
      w > 0.9
        ? { from: x - 0.6, to: x + 0.6, bottom: 1.18, top: 3.12 }
        : {
            from: x - w / 2,
            to: x + w / 2,
            bottom: b,
            top: t,
          },
    );
}
