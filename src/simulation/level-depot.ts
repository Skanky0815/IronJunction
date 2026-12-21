import type { GameState, Network } from '../shared/types';

import { networkLevel } from '../levels/catalog';
export {
  STALLS,
  ENTRY_STALL,
  SHED_STAND_TRACKS,
  SAND_STOCK,
} from '../levels/depot';
export function depot(n: Network) {
  const level = networkLevel(n);
  return level ? level.depot : (n.isolatedDepot ?? null);
}
export function sandCapacity(n: Network) {
  return depot(n)?.service.stock ?? 0;
}
export function tablePlan(n: Network) {
  const plan = depot(n)?.table;
  if (!plan) throw Error('Keine Drehscheibe eingerichtet.');
  return plan;
}

export function shedStands(n: Network) {
  const plan = depot(n);
  return plan?.table?.bays.filter((bay) => !bay.outdoor) ?? plan?.stands ?? [];
}
export function shedTracks(network: Network) {
  return shedStands(network).map((s) => s.track);
}
export function repairStands(n: Network) {
  return shedStands(n).flatMap(
    ({ track: edgeId, stall, markedLength, serviceLength, stopFromEnd }) => {
      const high = n.edges[edgeId]?.geometry.length;
      if (
        ![high, markedLength, serviceLength, stopFromEnd].every(
          Number.isFinite,
        ) ||
        !(
          markedLength > 0 &&
          markedLength <= serviceLength &&
          stopFromEnd >= 0 &&
          stopFromEnd < Math.min(high, markedLength)
        )
      )
        return [];
      return [
        {
          edgeId,
          stall,
          high,
          low: Math.max(0, high - markedLength),
          serviceLow: Math.max(0, high - serviceLength),
          distance: high - stopFromEnd,
        },
      ];
    },
  );
}
export function workshopPlaces(s: GameState) {
  return repairStands(s.network).length;
}
