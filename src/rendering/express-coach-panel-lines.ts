import { prussianLining } from './express-coach-lining';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import {
  EXPRESS as E,
  expressWindows,
  expressSmallWindows,
} from './express-coach-spec';
import type { ExpressVariant } from './express-coach-spec';
export function expressPanelLines(variant: ExpressVariant, side: number) {
  const positions = panelPositions(variant);
  return [
    ...prussianLining(variant, side, positions),
    ...positions.map((x) =>
      box(
        x - 0.016,
        side * 1.515 - 0.008,
        1.35,
        0.032,
        0.016,
        2.09 - 1.35,
        E.black,
      ),
    ),
  ];
}

function panelPositions(variant: ExpressVariant) {
  if (variant === 'wl6u') return [-4.54, -0.48, 3.54];
  if (variant === 'ab6u')
    return [-3, -1, 1, 3].map((i) => (i * E.doorBayStart) / 5);
  const windows = [
    ...expressSmallWindows(variant),
    ...expressWindows(variant),
  ].sort((a, b) => a.x - b.x);
  const edge = (index: number, direction: number) =>
    windows[index - 1].x + (direction * windows[index - 1].width) / 2;
  const gap = (left: number) => (edge(left, 1) + edge(left + 1, -1)) / 2;
  return ['ab4u', 'b4u'].includes(variant)
    ? [gap(4), gap(7)]
    : variant === 'c4u'
      ? [edge(3, 1), edge(6, -1), edge(8, 1)]
      : [edge(3, -1), -1.35, edge(7, 1)];
}

export function expressWaistLine(side: number) {
  const ends = [-1, 1].flatMap((end) => [
    tube(
      point(end * E.doorBayStart, side * 1.51, 2.09),
      point(end * 8.48, side * 1.025, 2.09),
      0.018,
      E.black,
    ),
    expressDoorWaistLine(end * 9.17, 0.02, side),
  ]);
  return [
    tube(
      point(-E.doorBayStart, side * 1.51, 2.09),
      point(E.doorBayStart, side * 1.51, 2.09),
      0.018,
      E.black,
    ),
    ...ends,
  ];
}
export function expressDoorWaistLine(x: number, width: number, side: number) {
  return tube(
    point(x - width / 2, side * 1.025, 2.09),
    point(x + width / 2, side * 1.025, 2.09),
    0.018,
    E.black,
  );
}
