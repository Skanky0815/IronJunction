import { point as p, type Part } from './modular/assembly';
import {
  flatWagonPart as part,
  flatFrameEnd,
  FLAT_RED as red,
  FLAT_BLACK as iron,
  type FlatWagonSpec,
  type FlatWagonLoad,
} from './flat-wagon-spec';
import { wagonInteriorPlank } from './wagon-interior-style';
import { box, surface, tube } from './platform-primitives';
import { FLAT_WAGON_VARIANTS } from '../shared/flat-wagon-variants';
import { ostbahnFrame } from './bay313';
import { openWagonEnd } from './goods-wagon-frame';
import { mffeCargo } from './mffe-load';
import { coveredRoof } from './sax349';
import { sax316Cab } from './sax316-cab';
import type { WagonPlate } from './goods-wagon-plates';
const sides = [-1, 1];
const crown = (y: number) => 2.45 - 0.27 * (y / 1.46) ** 2;
const trim = 0x66392f;
const pale = 0xfff9e9;
const insulated = (s: FlatWagonSpec) => s.variant.startsWith('mffen');

export function mffeParts(s: FlatWagonSpec, load: FlatWagonLoad): Part[] {
  const x = -s.bodyShift,
    h = s.halfDeck,
    n = insulated(s);
  const shell = [
    floor(h, x),
    ...sides.flatMap((d) => [
      part('mffe:head:' + d, head(d), p(x + d * h, 0, 1.2)),
      part('mffe:side:' + d, wall(d, n), p(x, d * 1.355, 1.2)),
      door(x, d, n),
    ]),
    ...(s.cab ? cab(x + h) : []),
  ];
  return [
    part('mffe:frame', ostbahnFrame(s)),
    ...sides.map((d) =>
      part('mffe:end:' + d, openWagonEnd(d, s.cab), p(flatFrameEnd(s, d))),
    ),
    ...(n ? shell.map(whitePaint) : shell),
    part('mffe:roof', coveredRoof(h + 0.085, crown, 1.46), p(x, 0, 1.2)),
    ...mffeCargo(x, load),
  ];
}
function floor(h: number, x: number) {
  return part(
    'mffe:floor',
    [box(-h, -1.355, -0.04, 2 * h, 2.71, 0.04, 0x928678, 'wagonInteriorWood')],
    p(x, 0, 1.2),
  );
}
function whitePaint(item: Part): Part {
  return {
    ...item,
    shapes: item.shapes.map((q) => {
      if (q.color === trim || q.color === 0x613b30)
        return { ...q, color: 0xb6b5aa };
      if (q.color !== red) return q;
      return { ...q, color: pale, material: 'wagonWhite' as const };
    }),
  };
}
function head(d: number) {
  const arc = Array.from({ length: 13 }, (_, i) =>
    Math.min(1.375, Math.max(-1.375, ((6 - i) * 1.46) / 6)),
  );
  return [
    surface(
      [p(0, -1.375), p(0, 1.375), ...arc.map((y) => p(0, y, crown(y) - 0.003))],
      red,
      'wagonWood',
    ),
    ...[-1.33, -0.55, 0.55, 1.33].map((y) =>
      box(
        d * 0.025 - 0.025,
        y - 0.034,
        -0.04,
        0.05,
        0.068,
        crown(Math.abs(y) + 0.034) + 0.035,
        trim,
      ),
    ),
    box(-0.026, -1.375, -0.04, 0.052, 2.75, 0.075, trim),
  ];
}
function wall(d: number, n: boolean) {
  const top = crown(1.375) - 0.003;
  return [
    ...sides.flatMap((e) => panel(d, e, n, top)),
    box(-0.76, -0.02, 0, 1.52, 0.04, 0.055, trim),
    box(-0.76, -0.02, 1.97, 1.52, 0.04, top - 1.97, red, 'wagonWood'),
    ...[0.025, 1.99].map((z) =>
      box(-1.81 + d * 0.74, d * 0.111 - 0.026, z, 3.62, 0.052, 0.052, trim),
    ),
    ...sides.map((e) =>
      tube(
        p(e * 0.56, -d * 0.22, -0.13),
        p(e * 0.56, d * 0.01, -0.57),
        0.021,
        iron,
      ),
    ),
    box(-0.68, d * 0.01 - 0.105, -0.61, 1.36, 0.21, 0.045, iron),
  ];
}
function panel(d: number, e: number, n: boolean, top: number) {
  const x = e > 0 ? 0.76 : -4;
  const depth = n ? 0.145 : 0.045;
  return [
    wagonInteriorPlank(
      box(
        x,
        d * 0.02 - (d > 0 ? depth : 0),
        0,
        3.24,
        depth,
        top,
        red,
        'wagonWood',
      ),
      d > 0 ? 'yMin' : 'yMax',
    ),
    ...[0.81, 1.86, 2.91, 3.96].map((u) =>
      box(e * u - 0.035, d * 0.04 - 0.02, -0.04, 0.07, 0.04, top + 0.035, trim),
    ),
    ...[0, top - 0.055].map((z) =>
      box(x, d * 0.04 - 0.02, z, 3.24, 0.04, 0.055, trim),
    ),
    ...(n ? latches(e * 2.385, d) : vent(e * 2.385, d)),
    ...(e === -d
      ? [box(e * 3.44 - 0.31, d * 0.031 - 0.01, 0.08, 0.62, 0.02, 0.43, iron)]
      : []),
  ];
}
function latches(x: number, d: number) {
  return [
    ...sides.map((e) =>
      box(
        x + e * 0.39 - 0.026,
        d * 0.033 - 0.012,
        1.43,
        0.052,
        0.024,
        0.33,
        trim,
      ),
    ),
    box(x - 0.39, d * 0.047 - 0.012, 1.55, 0.78, 0.024, 0.055, trim),
  ];
}
function vent(x: number, d: number) {
  return [
    box(x - 0.43, d * 0.028 - 0.008, 1.48, 0.86, 0.016, 0.54, trim),
    ...[0, 1, 2, 3, 4].map((i) =>
      box(x - 0.405, d * 0.044 - 0.01, 1.51 + i * 0.1, 0.81, 0.02, 0.076, red),
    ),
    ...sides.map((e) =>
      box(
        x + e * 0.4 - 0.022,
        d * 0.059 - 0.008,
        1.47,
        0.044,
        0.016,
        0.57,
        trim,
      ),
    ),
  ];
}
function door(x: number, d: number, n: boolean): Part {
  const handle = p(-d * 0.63, d * 0.075, 0.87);
  return {
    ...part(
      'mffe:door:' + d,
      [
        wagonInteriorPlank(
          box(-0.8, -0.02, 0, 1.6, 0.04, 1.94, red, 'wagonWood'),
          d > 0 ? 'yMin' : 'yMax',
        ),
        ...doorFrame(d, n),
        ...doorHandle(d),
      ],
      p(x, d * 1.46, 1.25),
    ),
    anchors: { handle },
  };
}
function doorHandle(d: number) {
  return [
    tube(
      p(-d * 0.63, d * 0.075, 0.66),
      p(-d * 0.63, d * 0.075, 1.08),
      0.023,
      iron,
    ),
    ...[0.66, 1.08].map((z) =>
      tube(p(-d * 0.63, 0, z), p(-d * 0.63, d * 0.075, z), 0.022, iron),
    ),
    tube(
      p(-d * 0.63, d * 0.077, 0.91),
      p(-d * 0.3, d * 0.077, 0.91),
      0.023,
      iron,
    ),
  ];
}
function doorFrame(d: number, n: boolean) {
  return [
    ...sides.flatMap((e) => [
      box(e * 0.764 - 0.036, d * 0.035 - 0.015, 0, 0.072, 0.03, 1.94, trim),
      box(e * 0.59 - 0.07, -0.04, 1.91, 0.14, 0.08, 0.1, trim),
    ]),
    ...(n ? [-0.62, 0.62] : []).map((x) =>
      box(x - 0.028, d * 0.042 - 0.017, 0.06, 0.056, 0.034, 1.82, trim),
    ),
    ...(n ? [0, 0.94, 1.88] : [0, 1.88]).map((z) =>
      box(-0.8, d * 0.035 - 0.015, z, 1.6, 0.03, 0.06, trim),
    ),
  ];
}
function cab(x: number) {
  const floor = 2.56;
  return [
    ...sax316Cab(x, floor, 'mffe'),
    part(
      'mffe:cab-support',
      [
        box(0.08, -0.56, 1.2, 0.65, 1.12, floor - 1.285, red, 'wagonWood'),
        box(-0.4, -0.635, 3.594, 0.52, 1.27, 0.056, red, 'wagonWood'),
      ],
      p(x),
    ),
  ];
}
function positions(s: FlatWagonSpec) {
  const n = insulated(s),
    ink = n ? 0x262727 : 0xfff1d8;

  const plate = (
    x: number,
    z: number,
    size: number,
    lines: string[],
  ): WagonPlate => ({
    x: x - s.bodyShift,
    reverseX: -x - s.bodyShift,
    y: 1.381,
    z,
    ink,
    height: 0,
    mark: null,
    caption: { district: '', size, lines },
  });
  return { plate, ink, n };
}
export function mffePlates(s: FlatWagonSpec, number?: string): WagonPlate[] {
  const { plate, ink, n } = positions(s);
  const serial =
    number?.replace(/^(Gm|N) /, '') ??
    FLAT_WAGON_VARIANTS[s.variant].model.split(' ').at(-1)!;
  return [
    {
      ...plate(-2.385, 2.29, 0.102, [
        'Meckl.Schwerin',
        serial,
        n ? 'Wärmeschutzwagen' : 'Gm',
      ]),
      mark: 'saxonCrown',
      emblemTint: ink,
      height: 0.18,
    },
    plate(-3.435, 3.21, 0.107, ['M.F.F.E.']),
    plate(-3.435, 2.7, 0.095, [
      'Ladefl. 21,3 m²',
      'Ladelänge 8 m',
      'Ladegew. 15000 kg',
    ]),
    { ...plate(-2.385, 1.193, 0.07, [serial]), y: 1.275, ink: 0xfff1d8 },
    plate(3.43, 1.8, 0.089, ['Achsst. 4,50 m']),
  ];
}
