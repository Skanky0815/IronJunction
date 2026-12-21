import { freightNeighbours, freightPlan } from './level-freight';
import type {
  GameState,
  NeighbourWagonRequest,
  WagonNeed,
} from '../shared/types';
import { departureTrack, stockDeparture } from './neighbour-stock-dispatch';
import {
  loadRequestedStock,
  prepareNeighbourStock,
} from './transfer-stock-loading';
import { WAGONS_NOT_READY } from './freight-need-plan';
import { requestFreight } from './freight-request';
import { stationById } from './neighbour-stock';
import { availableWagonsForNeed, validWagonNeed } from './transfer-wagon-need';
import { dayOf, inServiceHours } from './service-day';
import { neighbourWait } from './industries';
import { emit } from './engine-events';

export function requestNeighbourWagons(
  s: GameState,
  neighbourId: NeighbourWagonRequest['neighbourId'],
  need: WagonNeed,
) {
  if (
    !freightNeighbours(s).includes(neighbourId) ||
    !stationById(s.network, neighbourId) ||
    !validWagonNeed(s, neighbourId, need)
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
    !freightPlan(s).handover ||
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
  if (offerRequested(s)) return;
  if (s.interlockingMode === 'manual') offerFromStock(s);
}

function offer(
  s: GameState,
  request: NeighbourWagonRequest,
  stock: { ids: string[]; track: string },
) {
  try {
    requestFreight(s, undefined, undefined, request, stock);
    return true;
  } catch (error) {
    if (error instanceof Error && error.message === WAGONS_NOT_READY)
      return false;
    throw error;
  }
}

function offerRequested(s: GameState) {
  for (const request of s.transfers.wagonRequests) {
    const { neighbourId, need } = request;
    if (neighbourWait(neighbourId, s.time, s)) continue;
    loadRequestedStock(s, neighbourId, need);
    const ids = availableWagonsForNeed(s, neighbourId, need);
    if (ids.length !== need.count) continue;
    const track = departureTrack(s, neighbourId, ids);
    if (track && offer(s, request, { ids, track })) {
      cancelNeighbourWagonRequest(s, request.id);
      return true;
    }
  }
  return false;
}

function hasPendingReturn(s: GameState, neighbourId: string) {
  const relevant = (draft: GameState['transfers']['drafts'][number]) =>
    draft.neighbourId === neighbourId &&
    draft.need &&
    dayOf(draft.departure) === dayOf(s.time);
  return (
    s.transfers.drafts.some(relevant) ||
    s.transfers.trips.some(
      (t) =>
        t.draft &&
        relevant(t.draft) &&
        (t.phase === 'ordered' ||
          t.phase === 'departed' ||
          t.phase === 'arrived'),
    )
  );
}

function offerFromStock(s: GameState) {
  for (const id of freightNeighbours(s)) {
    if (
      !stationById(s.network, id) ||
      neighbourWait(id, s.time, s) ||
      hasPendingReturn(s, id)
    )
      continue;
    prepareNeighbourStock(s, id);
    const ready = stockDeparture(s, id);
    if (ready && offer(s, ready.request, ready)) return;
  }
}
