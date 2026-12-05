import { expressWallPanels } from './express-coach-wall-panels';
import { expressWindow } from './express-coach-windows';
import { expressEntrances } from './express-coach-entrances';
import { expressBadges } from './express-coach-badges';
import { tube } from './platform-primitives';
import { point } from './modular/assembly';
import {
  EXPRESS as E,
  expressPart,
  expressWindows,
} from './express-coach-spec';
import type { ExpressVariant } from './express-coach-spec';
export function expressBody(variant: ExpressVariant) {
  return [
    ...[-1, 1].map((side) =>
      expressPart(`wall:${side}`, [
        ...expressWallPanels(variant, side),
        ...expressBadges(side),
        ...expressWindows(variant).flatMap(({ x, width }) =>
          expressWindow(x, width, side),
        ),
        tube(
          point(-E.doorBayStart + 0.08, side * 1.51, 2.09),
          point(E.doorBayStart - 0.08, side * 1.51, 2.09),
          0.018,
          E.black,
        ),
        ...[-7.8, 7.8].flatMap((x) => expressWindow(x, 0.52, side, true)),
      ]),
    ),
    ...expressEntrances(variant),
  ];
}
