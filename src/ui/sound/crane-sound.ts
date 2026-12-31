import {
  boardCraneMast,
  boardCraneSite,
} from '../../rendering/board-crane-placement';
import { point, transform } from '../../rendering/modular/assembly';
import { sample } from '../../simulation/geometry';
import { loadingZone } from '../../simulation/loading-zones';
import type { vehiclePoses } from '../../simulation/track';
import type { CargoOrder, Network, LoadingSite } from '../../shared/types';
import { craneTime } from '../../simulation/point-loading';

export type CraneCue = {
  rate: number;
  offset?: number;
};

export function craneSound(order: CargoOrder) {
  const phase = (craneTime(order) % 18) / 18;
  const logs = order.commodity === 'Rundholz';
  if (phase >= 0.09 && phase < 0.11)
    return {
      name: 'timber',
      weight: 0.54,
      cue: { rate: 1.04, offset: 2.52 },
    } as const;
  if (phase >= 0.58 && phase < 0.62)
    return {
      name: 'timber',
      weight: 0.72,
      cue: { rate: logs ? 0.82 : 0.98, offset: 4.63 },
    } as const;
  if (phase >= 0.98) return;
  const loaded = phase >= 0.11 && phase < 0.58;
  const turning = (phase >= 0.22 && phase < 0.46) || phase >= 0.74;
  const weight = (turning ? 0.42 : 0.82) * (loaded ? 1 : 0.74);
  const rate = turning ? 0.71 : loaded ? 0.9 : 1.12;
  return { name: 'winch', weight, cue: { rate } } as const;
}

export function craneSource(
  network: Network,
  wagon: ReturnType<typeof vehiclePoses>[number],
  order: CargoOrder,
  cue: CraneCue,
) {
  const boards = order.commodity === 'Schnittholz';
  const site = boards ? boardCraneSite(network) : null;
  const origin =
    site ?? sample(network.edges[wagon.edgeId].geometry, wagon.distance);
  const reverse =
    boards || loadingZone(network, wagon.edgeId as LoadingSite).side < 0;
  const local =
    cue.offset === undefined
      ? boardCraneMast
      : point(0, craneTime(order) % 18 < 9 ? 2 * boardCraneMast.y : 0);
  return transform(
    local,
    point(origin.x, origin.y),
    origin.angle + (reverse ? Math.PI : 0),
  );
}
