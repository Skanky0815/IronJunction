import { bay310Styles } from '../shared/flat-wagon-variants';
import { point, type Part } from './modular/assembly';
import { flatWagonPart as part, type FlatWagonSpec } from './flat-wagon-spec';
import { flatInside, FLAT_INTERIOR_GRAY } from './flat-wagon-interior';
import { box, tube } from './platform-primitives';
import { endFittings } from './goods-wagon-frame';
import type { WagonPlate } from './goods-wagon-plates';

const sides = [-1, 1];
const iron = 0x29302a,
  edge = 0x42493e,
  green = 0x38533e;
const floor = 1.202;
const hingeOffset = 0.082;
const board = (i: number) => [green, 0x405d47, 0x395642, 0x3e5942][i % 4];
export function bay310Parts(s: FlatWagonSpec): Part[] {
  const h = s.variant === 'bay310' ? 1.1 : 1.35;
  return [
    part('bay310:frame', frame()),
    part('bay310:floor', [
      box(
        -3.455,
        -1.221,
        1.15,
        6.91,
        2.442,
        0.052,
        FLAT_INTERIOR_GRAY,
        'wagonInteriorWood',
      ),
    ]),
    ...sides.flatMap((d) => [
      part(
        'bay310:end:' + d,
        endFittings(d, false, true, { x: 0.038, y: 1.21 }),
        point(d * 3.462),
      ),
      part('bay310:head:' + d, head(d, h), point(d * 3.4775, 0, floor)),
      part('bay310:bow:' + d, bow(), point(d * 0.682, 0, floor)),
      part('bay310:side:' + d, wall(d, h), point(0, d * 1.2175, floor)),
      ...sides.map((e) => door(d, e, h)),
    ]),
  ];
}
function frame() {
  return [
    ...sides.flatMap((d) => [
      box(-3.5, d * 1.235 - 0.014, 1.144, 7, 0.028, 0.058, edge),
      box(-3.46, d * 1.09 - 0.032, 0.904, 6.92, 0.064, 0.246, iron),
      ...[0.904, 1.12].map((z) =>
        box(-3.46, d * 1.11 - 0.068, z, 6.92, 0.136, 0.03, edge),
      ),
      ...[-2.94, -1.825, -0.69, 0.69, 1.825, 2.94].map((x) =>
        box(x - 0.065, d * 1.09 - 0.074, 0.93, 0.13, 0.148, 0.19, iron),
      ),
    ]),
    ...[-3, -1.825, 0, 1.825, 3].map((x) =>
      box(x - 0.048, -1.19, 0.98, 0.096, 2.38, 0.17, iron),
    ),
  ];
}
export function planks(h: number, span: number, x: number, d: number, y = 0) {
  const rows = h > 1.2 ? 8 : 7,
    dz = h / rows;
  return Array.from({ length: rows }, (_, i) =>
    flatInside(
      box(x, y - 0.0225, i * dz, span, 0.045, dz, board(i), 'coachPaint'),
      d > 0 ? 'yMin' : 'yMax',
    ),
  );
}
function wall(d: number, h: number) {
  return sides.flatMap((e) => [
    ...planks(h, 2.86, e > 0 ? 0.595 : -3.455, d),
    ...[0, h - 0.04].map((z) =>
      box(e > 0 ? 0.595 : -3.47, -0.031, z, 2.875, 0.062, 0.04, edge),
    ),
    ...[0.637, 1.61, 2.54, 3.43].flatMap((x) => post(e * x, d, h)),
  ]);
}
export function post(x: number, d: number, h: number) {
  return [
    box(x - 0.04, d * 0.043 - 0.023, -0.055, 0.08, 0.046, h + 0.07, iron),
    box(x - 0.074, d * 0.05 - 0.025, -0.09, 0.148, 0.05, 0.128, edge),
    ...[0.083, h - 0.092].map((z) =>
      box(x - 0.053, d * 0.067 - 0.008, z, 0.106, 0.016, 0.04, edge),
    ),
  ];
}
export function headPlanks(d: number, h: number) {
  const rows = h > 1.2 ? 8 : 7,
    dz = h / rows;
  return Array.from({ length: rows }, (_, i) =>
    flatInside(
      box(-0.0225, -1.24, i * dz, 0.045, 2.48, dz, board(i), 'coachPaint'),
      d > 0 ? 'xMin' : 'xMax',
    ),
  );
}
function head(d: number, h: number) {
  return [
    ...headPlanks(d, h),
    box(-0.034, -1.25, h - 0.04, 0.068, 2.5, 0.04, edge),
    ...[-1.2, -0.47, 0.47, 1.2].map((y) =>
      box(d * 0.044 - 0.022, y - 0.039, -0.04, 0.044, 0.078, h + 0.045, iron),
    ),
    ...sides.map((e) =>
      tube(
        point(d * 0.05, 0.48 * e, 0.06),
        point(d * 0.05, 1.2 * e, h - 0.1),
        0.022,
        edge,
      ),
    ),
  ];
}
function bow() {
  const p = (i: number) =>
    point(0, (i - 5) * 0.25, 2.079 - 0.36 * ((i - 5) / 5) ** 2);
  return [
    ...Array.from({ length: 10 }, (_, i) => tube(p(i), p(i + 1), 0.021, iron)),
    ...sides.flatMap((d) => [
      tube(point(0, d * 1.25, 0.08), p(d > 0 ? 10 : 0), 0.023, iron),
      tube(point(0, d * 1.25, 1.42), p(d > 0 ? 9 : 1), 0.017, edge),
    ]),
  ];
}
function doorShapes(d: number, e: number, h: number) {
  const x = e > 0 ? -0.595 : 0;
  const y = -d * hingeOffset;
  return [
    ...planks(h, 0.595, x, d, y),
    ...[0.04, h - 0.108].map((z) =>
      box(x, y + d * 0.035 - 0.014, z, 0.587, 0.028, 0.068, iron),
    ),
    ...[0.04, 0.55].map((u) =>
      box(-e * u - 0.028, y + d * 0.038 - 0.016, 0, 0.056, 0.032, h, edge),
    ),
    ...[0.21, h - 0.25].flatMap((z) => [
      box(e > 0 ? -0.39 : 0, y + d * 0.04 - 0.015, z, 0.39, 0.03, 0.045, iron),
      tube(point(0, 0, z - 0.046), point(0, 0, z + 0.085), 0.029, edge),
    ]),
    latch(e, d, h, y),
  ];
}
function door(d: number, e: number, h: number): Part {
  return {
    ...part(
      'bay310:door:' + d + ':' + e,
      doorShapes(d, e, h),
      point(e * 0.595, d * (1.2175 + hingeOffset), floor),
    ),
    drive: 'bayDoor:' + d + ':' + e,
    anchors: {
      hinge: point(),
      handle: point(-e * 0.56, d * (0.09 - hingeOffset), h * 0.52),
    },
  };
}
export function bay310Plates(high: boolean, number?: string): WagonPlate[] {
  const serial =
    number?.replace(/^Oc?\s+/, '').trim() || bay310Styles[high ? 1 : 0].number;
  const z = high ? 2.16 : 1.99;
  const plate = (x: number) => ({ x, reverseX: -x, y: 1.246, ink: 0xf2d387 });
  return [
    {
      ...plate(-2.06),
      z,
      height: 0.31,
      mark: 'bayern',
      caption: {
        district: '',
        lines: ['K.Bay.Sts.B.', serial],
        size: 0.096,
      },
    },
    {
      ...plate(2.06),
      z: z - 0.08,
      height: 0,
      mark: null,
      caption: {
        district: '',
        lines: [high ? 'Oc' : 'O', '12 500 kg'],
        size: 0.103,
      },
    },
  ];
}

function latch(e: number, d: number, h: number, y: number) {
  return box(
    -e * 0.56 - 0.033,
    y + d * 0.066 - 0.025,
    h * 0.47,
    0.066,
    0.05,
    0.15,
    iron,
  );
}
