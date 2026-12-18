import type { GameState } from '../shared/types';
import { occupancy } from '../simulation/track';
import { blockAt, blockState } from '../simulation/blocks';
import type { RoadCrossingSite } from './road-crossing-site';

export type RoadCrossingMotion = { open: number; time: number };

export function roadCrossingDemand(s: GameState, site: RoadCrossingSite) {
  const block = blockAt(s.network, site.edgeId, site.distance);
  const status = block ? blockState(s, block) : 'reserved';
  const margin = site.width / 2 + 1;
  const crossingOccupied =
    status === 'occupied' &&
    occupancy(s).some(
      (p) =>
        p.edgeId === site.edgeId &&
        p.high >= site.distance - margin &&
        p.low <= site.distance + margin,
    );
  return {
    occupied: status === 'occupied',
    close: status !== 'free',
    crossingOccupied,
    blockId: block?.id ?? null,
  };
}

export function roadCrossingMotion(
  s: GameState,
  site: RoadCrossingSite,
  previous?: RoadCrossingMotion,
  time = s.time,
  second?: RoadCrossingSite,
) {
  const demand = combinedDemand(s, site, second);
  const dt = previous && time >= previous.time ? time - previous.time : 0;
  const initial = demand.close ? 0 : 1;
  const before = previous && time >= previous.time ? previous.open : initial;
  const open = demand.crossingOccupied
    ? 0
    : Math.max(0, Math.min(1, before + ((demand.close ? -1 : 1) * dt) / 12));
  const working = open !== before || (open > 0 && open < 1);
  return {
    open,
    time,
    occupied: demand.occupied,
    attendant: {
      visible: working || demand.close,
      working,
      crank: open * Math.PI * 12,
    },
  };
}

function combinedDemand(
  s: GameState,
  site: RoadCrossingSite,
  second?: RoadCrossingSite,
) {
  const first = roadCrossingDemand(s, site);
  const other = second && roadCrossingDemand(s, second);
  return {
    close: first.close || other?.close === true,
    occupied: first.occupied || other?.occupied === true,
    crossingOccupied:
      first.crossingOccupied || other?.crossingOccupied === true,
  };
}
