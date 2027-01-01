import { isCiwlStudy } from '../shared/ciwl-studies';
import { ciwlBody } from './ciwl-studies';
import { isDining } from '../shared/dining-coaches';
import { diningWall } from './dining-window';
import { diningFittings } from './dining-coaches';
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
  if (isCiwlStudy(variant)) return ciwlBody(variant);
  return standardBody(variant);
}
function standardBody(variant: ExpressVariant) {
  const dining = isDining(variant);
  return [
    ...[-1, 1].map((side) =>
      expressPart(
        `wall:${side}`,
        dining
          ? diningWall(variant, side)
          : [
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
            ],
      ),
    ),
    ...(dining
      ? diningFittings(variant)
      : variant === 'wl6u'
        ? [sleeperInterior()]
        : []),
    ...expressEntrances(variant, !dining && variant !== 'b4u'),
  ];
}
