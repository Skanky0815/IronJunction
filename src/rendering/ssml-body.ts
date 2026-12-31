import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { flatWagonPart as part } from './flat-wagon-spec';
import { WAGON_INNER_GRAY } from './wagon-interior-style';
import { SSML as S } from './ssml-spec';
export function ssmlBody(stakes = true) {
  return [
    part('deck', [
      box(
        S.rear,
        -S.halfWidth,
        1.25,
        S.front - S.rear,
        2 * S.halfWidth,
        0.05,
        WAGON_INNER_GRAY,
        'wagonInteriorWood',
      ),
    ]),
    loadingSills(),
    ...[-1, 1].flatMap((side) =>
      Array.from({ length: 6 }, (_, i) => stake(side, i, stakes)),
    ),
  ];
}
function stake(side: number, i: number, installed: boolean) {
  const x = S.rear + 0.7 + i * 2.68,
    y = side * (S.halfWidth + 0.07),
    black = 0x343b33;
  return {
    ...part(
      'stake:' + side + ':' + i,
      [
        ...(installed ? upright(black) : []),
        box(-0.13, -0.085, 1.03, 0.26, 0.17, 0.25, black),
        tube(point(-0.12, -0.1, 1.19), point(-0.12, 0.1, 1.19), 0.028, black),
        tube(
          point(0, -side * 0.04, 1.04),
          point(0, -side * 0.32, 0.9),
          0.024,
          black,
        ),
      ],
      point(x, y),
    ),
    anchors: {
      hinge: point(0, 0, 1.19),
      ...(installed ? { top: point(0, 0, 2.62) } : {}),
    },
  };
}

function loadingSills() {
  return part(
    'loading-sills',
    [-6.6, -4, -1.3, 1.3, 4, 6.6].map((x) =>
      box(
        x - 0.07,
        -1.38,
        1.3,
        0.14,
        2.76,
        0.085,
        WAGON_INNER_GRAY,
        'wagonInteriorWood',
      ),
    ),
  );
}

function upright(black: number) {
  return [
    box(-0.07, -0.027, 1.22, 0.14, 0.054, 1.4, black),
    ...[-0.055, 0.035].map((dy) =>
      box(-0.08, dy, 1.22, 0.16, 0.02, 1.4, 0x434b3e),
    ),
  ];
}
