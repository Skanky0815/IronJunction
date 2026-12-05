import {
  expressPanelLines,
  expressWaistLine,
} from './express-coach-panel-lines';
import { expressWallPanels } from './express-coach-wall-panels';
import { expressWindow } from './express-coach-windows';
import { expressEntrances } from './express-coach-entrances';
import { expressBadges } from './express-coach-badges';
import { expressPart, expressWindows } from './express-coach-spec';
import type { ExpressVariant } from './express-coach-spec';
export function expressBody(variant: ExpressVariant) {
  return [
    ...[-1, 1].map((side) =>
      expressPart(`wall:${side}`, [
        ...expressWallPanels(variant, side),
        ...expressBadges(side),
        ...expressPanelLines(variant, side),
        ...expressWindows(variant).flatMap(({ x, width }) =>
          expressWindow(x, width, side),
        ),
        ...expressWaistLine(side),
        ...[-7.8, 7.8].flatMap((x) => expressWindow(x, 0.52, side, true)),
      ]),
    ),
    ...expressEntrances(variant),
  ];
}
