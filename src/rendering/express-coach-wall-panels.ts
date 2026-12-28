import { box } from './platform-primitives';
import {
  EXPRESS as E,
  expressColor,
  expressWindows,
  expressSmallWindows,
} from './express-coach-spec';
import type { ExpressVariant } from './express-coach-spec';
export function expressWallPanels(variant: ExpressVariant, side: number) {
  const holes = [
    ...expressWindows(variant),
    ...expressSmallWindows(variant),
  ].sort((a, b) => a.x - b.x);
  const starts = [-E.doorBayStart, ...holes.map((h) => h.x + h.width / 2)];
  const ends = [...holes.map((h) => h.x - h.width / 2), E.doorBayStart];
  return [
    ...band(variant, side, -E.doorBayStart, E.doorBayStart, 1.4, 2.18),
    ...band(variant, side, -E.doorBayStart, E.doorBayStart, 3.11, E.eaves),
    ...starts.flatMap((a, i) => band(variant, side, a, ends[i], 2.18, 3.11)),
    box(
      -E.doorBayStart,
      side * E.halfWidth - 0.051,
      E.floor,
      E.doorBayStart * 2,
      0.102,
      1.4 - E.floor,
      0x191919,
    ),
  ];
}
function band(
  variant: ExpressVariant,
  side: number,
  a: number,
  b: number,
  bottom: number,
  top: number,
) {
  const cuts =
    variant === 'bc4u' && a < -1.35 && b > -1.35 ? [a, -1.35, b] : [a, b];
  return cuts
    .slice(1)
    .filter((end, i) => end > cuts[i])
    .map((end, i) =>
      box(
        cuts[i],
        side * E.halfWidth - 0.05,
        bottom,
        end - cuts[i],
        0.1,
        top - bottom,
        expressColor(variant, (cuts[i] + end) / 2),
        'coachPaint',
      ),
    );
}
