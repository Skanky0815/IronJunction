import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { extrude } from './t11-tank-body';
import { cityLayouts } from './t11-layout';
import { T11 } from './t11-spec';

const { red, darkRed } = T11;
export function t7FrameSide(
  s: number,
  boardProfile: number[][],
  sheet: number,
  deckEnd: number,
) {
  const y = s * 0.57 - 0.06;
  return [
    ...boardProfile.flatMap(([x, z, end, h]) => {
      const start = Math.max(x, -4.05);
      return extrude(
        [
          [start, 0.81],
          [end, 0.81],
          [end, h - sheet],
          [start, z - sheet],
        ],
        y,
        0.12,
        red,
      );
    }),
    ...bearingSupports(y),
    box(deckEnd, y, 0.9, 4.05 - deckEnd, 0.12, 0.28, red),
    box(2.49, y, 0.54, deckEnd - 2.49, 0.12, 0.27, darkRed),
    box(deckEnd, y, 0.54, 3.63 - deckEnd, 0.12, 0.36, darkRed),
    box(-4.05, y, 0.69, 1.19, 0.12, 0.12, red),
  ];
}

function bearingSupports(y: number) {
  return cityLayouts.t7.axles.flatMap((x) => [
    box(x - 0.58, y, 0.54, 0.315, 0.12, 0.27, red),
    box(x + 0.265, y, 0.54, 0.315, 0.12, 0.27, red),
  ]);
}

export function t7Suspension(s: number) {
  const { axles, radius } = cityLayouts.t7;
  const y = s * 0.58;
  return axles.flatMap((x) => [
    box(x - 0.17, y - 0.1, radius - 0.15, 0.34, 0.2, 0.31, T11.darkRed),
    ...[0, 1, 2].map((i) =>
      box(
        x - 0.41 + i * 0.075,
        y - 0.085,
        0.82 + i * 0.044,
        0.82 - i * 0.15,
        0.17,
        0.04,
        T11.black,
      ),
    ),
    ...[-0.38, 0.38].map((dx) =>
      box(x + dx - 0.025, y - 0.07, 0.8, 0.05, 0.14, 0.24, T11.darkRed),
    ),
    ...t7Brake(x, s, radius),
  ]);
}

function t7Brake(x: number, s: number, radius: number) {
  return [
    box(
      x - radius - 0.095,
      s * 0.79 - 0.065,
      radius - 0.13,
      0.075,
      0.13,
      0.26,
      T11.black,
    ),
    tube(
      point(x - radius - 0.08, s * 0.79, radius),
      point(x - radius - 0.17, s * 0.61, 1.08),
      0.033,
      T11.darkRed,
    ),
  ];
}

export function t7Guides(s: number) {
  const y = s * 0.58 - 0.08;
  return cityLayouts.t7.axles.flatMap((x) => [
    ...[-0.22, 0.22].map((dx) =>
      box(x + dx - 0.045, y, 0.43, 0.09, 0.16, 0.39, T11.red),
    ),
    box(x - 0.28, y, 0.39, 0.56, 0.16, 0.064, T11.darkRed),
  ]);
}
