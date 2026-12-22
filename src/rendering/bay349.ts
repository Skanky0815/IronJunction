import { point } from './modular/assembly';
import { flatWagonPart as part, FLAT_BLACK as iron } from './flat-wagon-spec';
import { box, tube } from './platform-primitives';
import { flatInside, FLAT_INTERIOR_GRAY } from './flat-wagon-interior';
import type { WagonPlate } from './goods-wagon-plates';

const sides = [-1, 1];
const posts = [-4.68, -2.36, 0, 2.36, 4.68];
const boards = [0x39533f, 0x405e47, 0x385540];
const edge = 0x50564a;

export function bay349Body(variant: 'bay349' | 'bay351' = 'bay349') {
  return [
    part(variant + ':deck', [deck()]),
    ...sides.flatMap((d) => [
      part(variant + ':wall:' + d, wall(d), point(0, d * 1.358, 1.3)),
      part(variant + ':head:' + d, head(d), point(d * 5.072, 0, 1.3)),
      ...posts.map((x, i) =>
        part(
          variant + ':stake:' + d + ':' + i,
          stake(i),
          point(x, d * 1.44, 1.3),
        ),
      ),
      ...sides.map((e) =>
        part(
          variant + ':end-stake:' + d + ':' + e,
          stake(e + 1),
          point(
            variant === 'bay351' && d > 0 ? 4.99 : d * 5.154,
            e * 0.78,
            1.3,
          ),
        ),
      ),
    ]),
  ];
}

function wall(d: number) {
  return [
    ...boards.map((c, i) =>
      flatInside(
        box(-5.05, -0.022, i * 0.128, 10.1, 0.044, 0.127, c, 'coachPaint'),
        d > 0 ? 'yMin' : 'yMax',
      ),
    ),
    box(-5.05, -0.029, 0.383, 10.1, 0.058, 0.017, edge),
    box(-5.05, -0.027, -0.065, 10.1, 0.054, 0.065, iron),
    ...sides.flatMap((e) =>
      [0.31, 1.85, 2.78, 4.99].flatMap((x) => strap(e * x, d)),
    ),
    ...posts.map((x) =>
      box(x - 0.09, -0.113 - d * 0.022, -0.19, 0.18, 0.226, 0.12, iron),
    ),
  ];
}
function strap(x: number, d: number) {
  return [
    box(x - 0.033, d * 0.031 - 0.01, -0.04, 0.066, 0.02, 0.424, iron),
    tube(
      point(x - 0.078, d * 0.049, 0),
      point(x + 0.078, d * 0.049, 0),
      0.027,
      edge,
    ),
    ...[0.086, 0.327].map((z) =>
      tube(point(x, d * 0.04, z), point(x, d * 0.052, z), 0.014, edge),
    ),
  ];
}
function head(d: number) {
  return [
    ...boards.map((c, i) =>
      flatInside(
        box(-0.022, -1.38, i * 0.128, 0.044, 2.76, 0.127, c, 'coachPaint'),
        d > 0 ? 'xMin' : 'xMax',
      ),
    ),
    box(-0.029, -1.38, 0.383, 0.058, 2.76, 0.017, edge),
    ...sides.flatMap((e) => [
      box(d * 0.032 - 0.012, e * 1.33 - 0.04, -0.04, 0.024, 0.08, 0.424, iron),
      box(-0.1, e * 0.78 - 0.089, -0.19, 0.216, 0.178, 0.12, iron),
      box(d * 0.032 - 0.012, e * 0.38 - 0.035, -0.04, 0.024, 0.07, 0.424, iron),
    ]),
  ];
}
function stake(i: number) {
  return [
    box(
      -0.051,
      -0.051,
      -0.175,
      0.102,
      0.102,
      1.625,
      [0x826443, 0x977751, 0x876b4c][i % 3],
      'timber',
    ),
    box(-0.076, -0.076, -0.115, 0.152, 0.152, 0.177, iron),
    ...[0.044, 0.329, 1.38].map((z) =>
      box(-0.059, -0.059, z, 0.118, 0.118, 0.042, edge),
    ),
  ];
}
export function bay349Plates(number?: string, shift = 0): WagonPlate[] {
  const plate = (x: number) => ({
    x: x - shift,
    reverseX: -x - shift,
    y: 1.386,
    z: 1.51,
    ink: 0xf2d387,
    height: 0,
    mark: null,
  });
  const caption = (...lines: string[]) => ({
    district: '',
    lines,
    size: 0.096,
  });
  return [
    { ...plate(-4.27), z: 1.36, height: 0.265, mark: 'bayern' },
    {
      ...plate(-3.48),
      caption: caption(
        'K.Bay.Sts.B.',
        number?.replace(/^(?:R|SmlRu)\s+/, '') ||
          (shift ? 'Au 76 413' : 'Re 76 001'),
      ),
    },
    { ...plate(3.66), caption: caption(shift ? 'SmlRu' : 'R') },
  ];
}

function deck() {
  return box(
    -5.05,
    -1.336,
    1.26,
    10.1,
    2.672,
    0.04,
    FLAT_INTERIOR_GRAY,
    'wagonInteriorWood',
  );
}
