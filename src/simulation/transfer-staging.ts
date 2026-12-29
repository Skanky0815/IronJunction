import type { Consist, GameState } from '../shared/types';
import { occupancy } from './track';

export function onTransferTrack(s: GameState, c: Consist) {
  if (c.offstage) return false;
  const occupied = occupancy(s).filter((o) => o.consistId === c.id);
  const edgeId = occupied[0]?.edgeId;
  const loan = c.vehicleIds.some((id) => s.vehicles[id].loan);
  return (
    occupied.length > 0 &&
    occupied.every((o) => o.edgeId === edgeId) &&
    !!s.network.stations?.some((station) =>
      [...station.freightTrackIds, ...(loan ? station.trackIds : [])].includes(
        edgeId,
      ),
    )
  );
}

export function transferStaged(s: GameState, c: Consist) {
  return (
    c.movementMode === 'shunt' &&
    c.speed === 0 &&
    !c.journey &&
    c.target === null &&
    !c.service &&
    !c.quarry &&
    onTransferTrack(s, c)
  );
}
