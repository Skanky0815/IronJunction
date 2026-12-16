import type {
  GameState,
  NeighbourWagonRequest,
  WagonNeed,
} from '../shared/types';
import { loadRequestedStock } from './transfer-stock-loading';
import { WAGONS_NOT_READY } from './freight-need-plan';
import { requestFreight } from './freight-request';
import { stationById } from './neighbour-stock';
import { validWagonNeed } from './transfer-wagon-need';
import { inServiceHours } from './service-day';
import { neighbourWait } from './industries';
import { emit } from './engine-events';

export function requestNeighbourWagons(
  s: GameState,
  neighbourId: NeighbourWagonRequest['neighbourId'],
  need: WagonNeed,
) {
  if (
    !stationById(s.network, neighbourId) ||
    !validWagonNeed(neighbourId, need)
  )
    throw Error(
      'Bauart, Anzahl und Ladung für einen erreichbaren Nachbarn wählen.',
    );
  s.transfers.wagonRequests.push({
    id: `wagenbedarf-${s.nextId++}`,
    neighbourId,
    need: structuredClone(need),
  });
  emit(
    s,
    `${stationById(s.network, neighbourId)!.name}: Wagenbedarf gemeldet.`,
  );
}

export function cancelNeighbourWagonRequest(s: GameState, requestId: string) {
  s.transfers.wagonRequests = s.transfers.wagonRequests.filter(
    (request) => request.id !== requestId,
  );
}

export function tickNeighbourWagonRequests(s: GameState, dt: number) {
  if (
    !s.transfers.wagonRequests.length ||
    !inServiceHours(s.time) ||
    Math.floor(s.time / 5) === Math.floor((s.time - dt) / 5) ||
    (s.freight &&
      (s.freight.phase !== 'complete' ||
        s.time < s.freight.availableAt ||
        s.lineBlocks.some((line) =>
          line.trains.some((train) => train.consistId === s.freight?.consistId),
        )))
  )
    return;
  for (const request of s.transfers.wagonRequests) {
    if (neighbourWait(request.neighbourId, s.time)) continue;
    loadRequestedStock(s, request.neighbourId, request.need);
    try {
      requestFreight(s, undefined, undefined, request);
    } catch (error) {
      if (error instanceof Error && error.message === WAGONS_NOT_READY)
        continue;
      throw error;
    }
    cancelNeighbourWagonRequest(s, request.id);
    return;
  }
}
