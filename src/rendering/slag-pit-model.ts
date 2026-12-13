import { point, type Part } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { HALF_GAUGE_3D, RAIL_PROFILE } from './tracks/track3d/track3d-profile';

import { PIT_LENGTH } from '../simulation/slag-pit';
const half = PIT_LENGTH / 2;
const floor = -1.05;
const iron = 0x53463c;
const rim = 0x857a69;
const wall = 0x65443a;

function cheek(side: number) {
  const seat = side * HALF_GAUGE_3D;
  return [
    box(
      -half,
      side > 0 ? 0.53 : -1.02,
      floor,
      PIT_LENGTH,
      0.49,
      0.9,
      wall,
      'hutBrick',
    ),
    box(
      -half,
      seat - 0.13,
      -0.15,
      PIT_LENGTH,
      0.26,
      0.15 - RAIL_PROFILE.height,
      iron,
      'iron',
    ),
    ...walkway(side),
  ];
}

function walkway(side: number) {
  return [
    box(
      -half,
      side > 0 ? 1 : -2.05,
      -0.28,
      PIT_LENGTH,
      1.05,
      0.16,
      0x776b5b,
      'paving',
    ),
    ...Array.from({ length: PIT_LENGTH }, (_, i) =>
      box(
        i - half,
        side > 0 ? 0.88 : -1.25,
        -0.16,
        0.986,
        0.37,
        0.11,
        rim,
        'platformStone',
      ),
    ),
  ];
}

function steps(side: number) {
  return Array.from({ length: 5 }, (_, i) => {
    const x = half - (i + 1) * 0.27;
    return box(
      side > 0 ? x : -x - 0.27,
      -0.53,
      floor,
      0.27,
      1.06,
      0.91 - i * 0.18,
      0x655d52,
      'stone',
    );
  });
}

function slag(x: number, length: number, height: number) {
  const a = point(x, -0.49, floor),
    b = point(x + length, -0.49, floor);
  const c = point(x + length, 0.49, floor),
    d = point(x, 0.49, floor);
  const e = point(x + length * 0.38, 0.08, floor + height);
  const f = point(x + length * 0.7, -0.12, floor + height * 0.8);
  return [
    [a, b, f, e],
    [b, c, f],
    [c, d, e, f],
    [d, a, e],
  ].map((points, i) =>
    surface(points, [0x443c35, 0x58473b, 0x393330, 0x655348][i], 'coal'),
  );
}

function skip() {
  const x = -3,
    y = -2.65;
  return [
    box(x - 0.87, y - 0.51, -0.17, 1.74, 1.02, 0.16, iron, 'iron'),
    ...[-1, 1].flatMap((side) => skipSide(x, y, side)),
    box(x - 0.81, y - 0.46, 0.38, 1.62, 0.92, 0.08, 0x574b43, 'coal'),
  ];
}

function skipSide(x: number, y: number, s: number) {
  return [
    box(
      x - 0.87,
      y + s * 0.49 - 0.025,
      -0.01,
      1.74,
      0.05,
      0.64,
      0x764937,
      'iron',
    ),
    box(x + s * 0.84 - 0.025, y - 0.47, -0.01, 0.05, 0.94, 0.64, iron, 'iron'),
    tube(
      point(x - 0.89, y + s * 0.49, 0.64),
      point(x + 0.89, y + s * 0.49, 0.64),
      0.04,
      iron,
      'iron',
    ),
  ];
}

export function slagPitPart(origin = point(), yaw = 0): Part {
  return {
    id: 'slag-pit',
    origin,
    yaw,
    anchors: { centre: point(), bottom: point(0, 0, floor) },
    shapes: [
      box(-half, -0.53, floor - 0.1, PIT_LENGTH, 1.06, 0.1, 0x211e1d, 'stone'),
      ...cheek(-1),
      ...cheek(1),
      ...steps(-1),
      ...steps(1),
      ...slag(-5.4, 3.8, 0.48),
      ...slag(-1.6, 4.7, 0.57),
      ...slag(3.1, 2.4, 0.34),
      ...skip(),
    ],
  };
}
