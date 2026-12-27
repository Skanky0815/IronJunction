import { pruneEmptyConsists } from './track';
import { lineFor } from './train-services';
import { handover } from './level-freight';
import type { GameState } from '../shared/types';
import { freightOriginName, type FreightOrigin } from './freight-direction';
import { freightVanId } from './freight-fleet';
import { transferPortal } from './freight-phases';
import { COUPLER_GAP } from './track';
import { offstageAt } from './portals';

export function addFreightTrain(
  s: GameState,
  locomotiveId: string,
  incomingIds: string[],
  origin?: FreightOrigin,
) {
  const vehicleIds = [locomotiveId, freightVanId(s), ...incomingIds];
  const length = vehicleIds.reduce(
    (sum, id, i) => sum + s.vehicles[id].length + (i ? COUPLER_GAP : 0),
    0,
  );
  s.consists.push({
    id: lineFor(s, 'freight').consistId,
    ...offstageAt(transferPortal(s, origin ?? handover(s)), length),
    movementMode: 'train',
    vehicleIds,
    target: null,
    speed: 0,
    acceleration: 0,
    stopReason: 'destination',
    status: `Bereit · ${freightOriginName(s, origin)}`,
  });
}

export function collectStock(s: GameState, ids: string[]) {
  if (!ids.length) return;
  for (const c of s.consists)
    c.vehicleIds = c.vehicleIds.filter((id) => !ids.includes(id));
  pruneEmptyConsists(s);
  s.transfers.parkedWagons = s.transfers.parkedWagons.filter(
    (w) => !ids.includes(w.vehicleId),
  );
}
