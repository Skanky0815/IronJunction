import { branchAt } from './branch-station';
import { freightNeighbours } from './level-freight';
import type {
  GameState,
  NeighbourWagonRequest,
  WagonNeed,
} from '../shared/types';
import {
  loadRequestedStock,
  prepareNeighbourStock,
} from './transfer-stock-loading';
import { stationById } from './neighbour-stock';
import { availableWagonsForNeed, validWagonNeed } from './transfer-wagon-need';
import { dayOf, inServiceHours } from './service-day';
import { neighbourWait, industry } from './industries';
import { linkedPartner } from './linked-trip';
import { watchNeighbourStock } from './neighbour-stock-notice';
import { emit } from './engine-events';
import { releasePurchases } from './purchase-pickup';

export function requestNeighbourWagons(
  s: GameState,
  neighbourId: NeighbourWagonRequest['neighbourId'],
  need: WagonNeed,
) {
  if (
    (!branchAt(s, neighbourId) &&
      (!freightNeighbours(s).includes(neighbourId) ||
        !stationById(s.network, neighbourId))) ||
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
  emit(s, `${industry(neighbourId, s).name}: Wagenbedarf gemeldet.`);
}

export function cancelNeighbourWagonRequest(s: GameState, requestId: string) {
  s.transfers.wagonRequests = s.transfers.wagonRequests.filter(
    (request) => request.id !== requestId,
  );
}

export function requestedWagons(s: GameState, request: NeighbourWagonRequest) {
  return availableWagonsForNeed(s, request.neighbourId, request.need);
}

export function coveredRequests(
  s: GameState,
  neighbourId: string,
  taken: readonly string[],
) {
  let open = [...taken];
  return s.transfers.wagonRequests.filter((request) => {
    if (request.neighbourId !== neighbourId) return false;
    const { need } = request;
    const ids = availableWagonsForNeed(s, neighbourId, need, undefined, open);
    if (ids.length < need.count) return false;
    open = open.filter((id) => !ids.includes(id));
    return true;
  });
}

export function tickNeighbourStock(s: GameState, dt: number) {
  if (
    !inServiceHours(s.time) ||
    Math.floor(s.time / 5) === Math.floor((s.time - dt) / 5)
  )
    return;
  releasePurchases(s);
  for (const { id } of s.linked?.freightRun?.branches ?? []) {
    if (branchAt(s, id) && !neighbourWait(id, s.time, s)) {
      prepareRequests(s, id);
      prepareNeighbourStock(s, id);
    }
  }
  for (const id of freightNeighbours(s)) {
    if (
      !stationById(s.network, id) ||
      linkedPartner(s, id) ||
      neighbourWait(id, s.time, s)
    )
      continue;
    watchNeighbourStock(s, id, () => {
      prepareRequests(s, id);
      if (!hasPendingReturn(s, id)) prepareNeighbourStock(s, id);
    });
  }
}

function prepareRequests(s: GameState, neighbourId: string) {
  for (const request of s.transfers.wagonRequests)
    if (request.neighbourId === neighbourId)
      loadRequestedStock(s, neighbourId, request.need);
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
