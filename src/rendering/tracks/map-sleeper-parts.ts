import { memoByNetwork } from './track3d/track3d-network-memo';
import {
  scissorsSleepers,
  stationDiamondGap,
  stationDiamondSleepers,
} from './slip/scissors';
import type { Network } from '../../shared/types';
import { point } from '../modular/assembly';
import { slagPitSites } from '../slag-pit-site';
import { slagPitPart } from '../slag-pit-model';
import { mapTurnoutSleepers } from './map-turnout-sleepers';
import { sleeperBandBoundaries } from './map-sleeper-boundaries';
import { ordinarySleeperRuns } from './map-sleeper-runs';
import { slipFootprint, slipSwitchIds } from './slip/slip-map-frame';
import { slipSleeperParts } from './slip/slip-map-parts';
import { runSleeperParts, turnoutSleeperPart } from './track3d/track3d-network';
import { quayRanges } from '../quay-footprint';

export function sleeperParts(network: Network) {
  const { plans, pits, bands } = sleeperLayout(network);
  const parts = [
    ...[...plans.values()].flat().map(turnoutSleeperPart),
    ...slipSleeperParts(network),
    ...stationDiamondSleepers(network),
  ];
  for (const pit of pits) {
    const part = slagPitPart(point(pit.x, pit.y, pit.z), pit.angle);
    parts.push({ ...part, id: part.id + ':' + pit.edgeId });
  }
  for (const { edge, runs, joints } of bands)
    parts.push(...runSleeperParts(edge, runs, joints));
  return scissorsSleepers(network, parts);
}

export const sleeperLayout = memoByNetwork((network: Network) => {
  const plans = turnoutPlans(network);
  const ranges = sleeperBandBoundaries(network, plans);
  const pits = slagPitSites(network);
  for (const pit of pits)
    ranges[pit.edgeId].push({ low: pit.low, high: pit.high });
  const bands = Object.values(network.edges).map((edge) => {
    const excluded = [
      ...ranges[edge.id],
      ...stationDiamondGap(network, edge),
      ...slipFootprint(network, edge.id).map(([low, high]) => ({
        low,
        high,
      })),
      ...quayRanges(network, edge),
    ];
    const length = edge.geometry.length;
    const { runs, joints } = ordinarySleeperRuns(length, excluded);
    return { edge, runs, joints };
  });
  return { plans, pits, bands };
});

function turnoutPlans(network: Network) {
  const slips = slipSwitchIds(network);
  return new Map(
    network.switches
      .filter((sw) => !slips.has(sw.id))
      .map((sw) => [sw.id, mapTurnoutSleepers(network, sw)]),
  );
}
