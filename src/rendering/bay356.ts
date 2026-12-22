import { point, type Part } from './modular/assembly';
import {
  flatWagonPart as part,
  flatDeckEnd,
  FLAT_RED,
  type FlatWagonSpec,
} from './flat-wagon-spec';
import { flatWagonFrame } from './flat-wagon-frame';
import { flatWagonCab } from './flat-wagon-cab';
import { flatInside, FLAT_INTERIOR_GRAY } from './flat-wagon-interior';
import { box, tube } from './platform-primitives';
import { bayStake } from './bay358';

const sides = [-1, 1];
const iron = 0x2d342e,
  edge = 0x484f43,
  green = 0x38533e;
const posts = [-4.32, -1.45, 1.45, 4.32];

export function bay356Parts(s: FlatWagonSpec) {
  return [
    ...flatWagonFrame(s),
    part('bay356:deck', deck(), point(-s.bodyShift, 0, s.floor)),
    part('bay356:bearers', bearers()),
    ...sides.flatMap((d) => bodySide(s, d)),
    ...bavarianBrakeCab(s),
  ];
}
function bodySide(s: FlatWagonSpec, d: number) {
  const y = d * 1.3465;
  return [
    part(
      'bay356:head:' + d,
      head(d),
      point(d * 5.125 - s.bodyShift, 0, s.floor),
    ),
    ...sides.map((e) =>
      part(
        'bay356:side:' + d + ':' + e,
        wall(d),
        point(e * 2.55 - s.bodyShift, y, s.floor),
      ),
    ),
    ...posts.map((x, i) =>
      part(
        'bay356:stake:' + d + ':' + i,
        bayStake(),
        point(x - s.bodyShift, d * 1.26, s.floor),
      ),
    ),
  ];
}
function deck() {
  return [
    box(
      -5.1,
      -1.327,
      -0.04,
      10.2,
      2.654,
      0.04,
      FLAT_INTERIOR_GRAY,
      'wagonInteriorWood',
    ),
    ...sides.flatMap((d) => [
      box(-5.15, d * 1.346 - 0.024, -0.068, 10.3, 0.048, 0.068, iron),
      ...posts.map((x) =>
        box(x - 0.072, d * 1.26 - 0.07, -0.216, 0.144, 0.14, 0.215, edge),
      ),
    ]),
  ];
}
function bearers() {
  return sides.flatMap((d) =>
    sides.flatMap((e) =>
      [-0.62, 0.62].map((offset) =>
        box(
          e * 3.3 + offset - 0.07,
          d * 1.11 - 0.16,
          0.985,
          0.14,
          0.32,
          0.21,
          iron,
        ),
      ),
    ),
  );
}
function wall(d: number) {
  const board = flatInside(
    box(-2.549, -0.0225, 0, 5.098, 0.045, 0.3, green, 'coachPaint'),
    d > 0 ? 'yMin' : 'yMax',
  );
  return [
    board,
    box(-2.549, -0.03, 0.28, 5.098, 0.06, 0.02, edge),
    box(-2.549, d * 0.023 - 0.003, 0.148, 5.098, 0.006, 0.005, iron),
    ...sides.map((e) =>
      box(e * 2.51 - 0.038, d * 0.033 - 0.011, 0, 0.076, 0.022, 0.3, iron),
    ),
    ...[-2.2, -0.74, 0.74, 2.2].flatMap((x) => hinge(d, x)),
  ];
}
function hinge(d: number, x: number) {
  const y = d * 0.045;
  return [
    box(x - 0.037, y - 0.023, -0.05, 0.074, 0.046, 0.31, iron),
    tube(point(x - 0.087, y, 0.012), point(x + 0.087, y, 0.012), 0.032, edge),
    ...[0.065, 0.223].map((z) =>
      tube(point(x, y, z), point(x, d * 0.077, z), 0.014, edge),
    ),
  ];
}
function head(d: number) {
  return [
    flatInside(
      box(-0.025, -1.369, 0, 0.05, 2.738, 0.3, green, 'coachPaint'),
      d > 0 ? 'xMin' : 'xMax',
    ),
    box(-0.03, -1.369, 0.28, 0.06, 2.738, 0.02, edge),
    ...[-1.31, -0.74, 0.74, 1.31].map((y) =>
      box(d * 0.034 - 0.01, y - 0.038, -0.045, 0.02, 0.076, 0.34, iron),
    ),
    ...(d < 0
      ? [
          ...[0.075, 0.24].map((z) =>
            tube(point(-0.03, -1.31, z), point(-0.16, -1.31, z), 0.018, iron),
          ),
          tube(
            point(-0.16, -1.31, 0.075),
            point(-0.16, -1.31, 0.24),
            0.018,
            iron,
          ),
        ]
      : []),
  ];
}
export function bavarianBrakeCab(s: FlatWagonSpec) {
  return [
    ...flatWagonCab(s).map(cabPaint),
    part(s.variant + ':cab-trim', cabTrim(), point(flatDeckEnd(s, 1))),
  ];
}
function cabPaint(p: Part): Part {
  const colors = new Map([
    [FLAT_RED, green],
    [0x613b30, iron],
  ]);
  return {
    ...p,
    shapes: p.shapes.map((s) => ({
      ...s,
      color: colors.get(s.color) ?? s.color,
    })),
  };
}
function cabTrim() {
  return sides.flatMap((d) => [
    box(0.033, d * 0.643 - 0.012, 1.495, 0.082, 0.024, 1.62, iron),
    box(0.611, d * 0.643 - 0.012, 1.495, 0.072, 0.024, 1.62, iron),
    box(-0.04, d * 0.68 - 0.018, 3.085, 0.79, 0.036, 0.045, iron),
    tube(
      point(0.063, d * 0.71, 1.67),
      point(0.063, d * 0.71, 2.4),
      0.017,
      edge,
    ),
    ...[1.67, 2.4].map((z) =>
      tube(point(0.063, d * 0.64, z), point(0.063, d * 0.71, z), 0.017, edge),
    ),
  ]);
}
