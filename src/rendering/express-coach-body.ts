import {
  expressPanelLines,
  expressWaistLine,
} from './express-coach-panel-lines';
import { sleeperInterior } from './express-sleeper';
import { expressWallPanels } from './express-coach-wall-panels';
import { expressWindow } from './express-coach-windows';
import { expressEntrances } from './express-coach-entrances';
import { expressBadges } from './express-coach-badges';
import {
  expressPart,
  expressWindows,
  expressSmallWindows,
} from './express-coach-spec';
import type { ExpressVariant } from './express-coach-spec';
export function expressBody(variant: ExpressVariant) {
  return [
    ...[-1, 1].map((side) =>
      expressPart(`wall:${side}`, [
        ...expressWallPanels(variant, side),
        ...expressBadges(side, variant),
        ...expressPanelLines(variant, side),
        ...expressWindows(variant).flatMap(({ x, width }) =>
          expressWindow(x, width, side),
        ),
        ...expressWaistLine(side),
        ...expressSmallWindows(variant).flatMap(({ x, width, frosted }) =>
          expressWindow(x, width, side, frosted),
        ),
      ]),
    ),
    ...(variant === 'wl6u' ? [sleeperInterior()] : []),
    ...expressEntrances(variant, variant !== 'b4u'),
  ];
}
