import { point } from './modular/assembly';
import {
  flatWagonPart as part,
  flatFrameEnd,
  type FlatWagonSpec,
} from './flat-wagon-spec';
import { flatInside, FLAT_INTERIOR_GRAY } from './flat-wagon-interior';
import { box, tube } from './platform-primitives';
import { endFittings } from './goods-wagon-frame';
import type { WagonPlate } from './goods-wagon-plates';

const sides = [-1, 1];
const iron = 0x2d342e,
  edge = 0x474e43,
  green = 0x38533e;
const posts = [-4.24, -1.47, 1.47, 4.24];

export function bay358Parts(s: FlatWagonSpec) {
  return [
    part('bay358:frame', frame(s.floor)),
    deck(s.floor),
    ...sides.flatMap((d) => [
      part(
        'bay358:end:' + d,
        endFittings(d, false, true, 'none'),
        point(flatFrameEnd(s, d)),
      ),
      part('bay358:head:' + d, head(d), point(d * 5.0225, 0, s.floor)),
      ...sides.map((e) =>
        part(
          'bay358:side:' + d + ':' + e,
          wall(d),
          point(e * 2.5, d * 1.2375, s.floor),
        ),
      ),
      ...posts.map((x, i) =>
        part(
          'bay358:stake:' + d + ':' + i,
          bayStake(),
          point(x, d * 1.152, s.floor),
        ),
      ),
    ]),
  ];
}

function deck(floor: number) {
  return part(
    'bay358:deck',
    [
      box(
        -5,
        -1.22,
        -0.04,
        10,
        2.44,
        0.04,
        FLAT_INTERIOR_GRAY,
        'wagonInteriorWood',
      ),
    ],
    point(0, 0, floor),
  );
}
function frame(floor: number) {
  const z = floor - 0.04;
  return [
    ...sides.flatMap((d) => [
      box(-5.045, d * 1.087 - 0.032, z - 0.255, 10.09, 0.064, 0.255, iron),
      ...[z - 0.255, z - 0.031].map((h) =>
        box(-5.045, d * 1.105 - 0.077, h, 10.09, 0.154, 0.031, edge),
      ),
      box(-5.045, d * 1.238 - 0.026, z - 0.035, 10.09, 0.052, 0.075, iron),
      ...posts.map((x) =>
        box(x - 0.078, d * 1.152 - 0.061, z - 0.21, 0.156, 0.122, 0.21, edge),
      ),
    ]),
    ...[-4.8, -3.5, -1.75, 0, 1.75, 3.5, 4.8].map((x) =>
      box(x - 0.05, -1.23, z - 0.18, 0.1, 2.46, 0.18, iron),
    ),
  ];
}
function wall(d: number) {
  return [
    flatInside(
      box(-2.499, -0.0225, 0, 4.998, 0.045, 0.29, green, 'coachPaint'),
      d > 0 ? 'yMin' : 'yMax',
    ),
    box(-2.499, d * 0.023 - 0.003, 0.143, 4.998, 0.006, 0.005, iron),
    box(-2.499, -0.029, 0.274, 4.998, 0.058, 0.016, edge),
    ...sides.map((e) =>
      box(e * 2.463 - 0.035, d * 0.032 - 0.01, 0, 0.07, 0.02, 0.29, iron),
    ),
    ...[-2.15, -0.72, 0.72, 2.15].flatMap((x) => [
      box(x - 0.037, d * 0.034 - 0.012, -0.055, 0.074, 0.024, 0.31, iron),
      tube(
        point(x - 0.097, d * 0.046, 0.006),
        point(x + 0.097, d * 0.046, 0.006),
        0.032,
        edge,
      ),
      ...[0.075, 0.213].map((z) =>
        tube(point(x, d * 0.046, z), point(x, d * 0.059, z), 0.015, edge),
      ),
    ]),
  ];
}
function head(d: number) {
  return [
    flatInside(
      box(-0.0225, -1.26, 0, 0.045, 2.52, 0.29, green, 'coachPaint'),
      d > 0 ? 'xMin' : 'xMax',
    ),
    box(-0.029, -1.26, 0.274, 0.058, 2.52, 0.016, edge),
    ...sides.flatMap((e) => [
      box(d * 0.035 - 0.014, e * 1.215 - 0.042, 0, 0.028, 0.084, 0.29, iron),
      box(
        d * 0.035 - 0.014,
        e * 0.735 - 0.038,
        -0.055,
        0.028,
        0.076,
        0.32,
        iron,
      ),
      tube(
        point(d * 0.045, e * 0.735 - 0.1, 0),
        point(d * 0.045, e * 0.735 + 0.1, 0),
        0.032,
        edge,
      ),
    ]),
    ...grip(d),
  ];
}
function grip(d: number) {
  return [
    ...[0.08, 0.24].map((z) =>
      tube(
        point(d * 0.04, d * 1.215, z),
        point(d * 0.16, d * 1.215, z),
        0.019,
        iron,
      ),
    ),
    tube(
      point(d * 0.16, d * 1.215, 0.08),
      point(d * 0.16, d * 1.215, 0.24),
      0.019,
      iron,
    ),
  ];
}
export function bayStake() {
  return [
    tube(point(0, 0, -0.045), point(0, 0, 1.635), 0.041, iron),
    ...[0, 0.248, 1.555].map((z) =>
      tube(point(0, 0, z), point(0, 0, z + 0.042), 0.053, edge),
    ),
  ];
}
export function bayPlatformPlates(
  number: string,
  y: number,
  z: number,
  shift = 0,
): WagonPlate[] {
  const plate = (x: number) => ({
    x: x - shift,
    reverseX: -x - shift,
    y,
    z,
    ink: 0xf2d387,
    height: 0,
    mark: null,
  });
  const caption = (...lines: string[]) => ({
    district: '',
    lines,
    size: 0.082,
  });
  return [
    { ...plate(-4.38), z: z - 0.115, height: 0.21, mark: 'bayern' },
    {
      ...plate(-3.78),
      caption: caption('K.Bay.Sts.B.', number.replace(/^Sml\s+/, '')),
    },
    { ...plate(3.93), caption: caption('Sml', '15 000 kg') },
  ];
}
