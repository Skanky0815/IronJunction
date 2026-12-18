import {
  scissorsSleepers,
  stationDiamondGap,
  stationDiamondSleepers,
} from './slip/scissors';
import type { Network } from '../../shared/types';
import { point } from '../modular/assembly';
import { slagPitSite } from '../slag-pit-site';
import { slagPitPart } from '../slag-pit-model';
import { mapTurnoutSleepers } from './map-turnout-sleepers';
import { sleeperBandBoundaries } from './map-sleeper-boundaries';
import { ordinarySleeperRuns } from './map-sleeper-runs';
import { slipFootprint, slipSwitchIds } from './slip/slip-map-frame';
import { slipSleeperParts } from './slip/slip-map-parts';
import { runSleeperParts, turnoutSleeperPart } from './track3d/track3d-network';
import { quayRanges } from '../quay-footprint';

export function sleeperParts(network: Network) {
  const plans = turnoutPlans(network),
    parts = [
      ...[...plans.values()].flat().map(turnoutSleeperPart),
      ...slipSleeperParts(network),
      ...stationDiamondSleepers(network),
    ],
    ranges = sleeperBandBoundaries(network, plans);
  const pit = slagPitSite(network);
  if (pit) {
    ranges[pit.edgeId].push({ low: pit.low, high: pit.high });
    parts.push(slagPitPart(point(pit.x, pit.y), pit.angle));
  }
  for (const edge of Object.values(network.edges)) {
    const excluded = [
      ...ranges[edge.id],
      ...stationDiamondGap(network, edge),
      ...slipFootprint(network, edge.id).map(([low, high]) => ({
        low,
        high,
      })),
      ...quayRanges(network, edge),
    ];
    const { runs, joints } = ordinarySleeperRuns(
      edge.geometry.length,
      excluded,
    );
    parts.push(...runSleeperParts(edge, runs, joints));
  }
  return scissorsSleepers(network, parts);
}

function turnoutPlans(network: Network) {
  const slips = slipSwitchIds(network);
  return new Map(
    network.switches
      .filter((sw) => !slips.has(sw.id))
      .map((sw) => [sw.id, mapTurnoutSleepers(network, sw)]),
  );
}
