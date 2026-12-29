import type {
  GameState,
  NeighbourWagonPlacement,
  NeighbourWagonRequest,
} from '../shared/types';
import { neighbourYard, type YardTrack } from './neighbour-yard-layout';
import { legacyOccupancy } from './neighbour-yard';
import { remainingYardLength } from './neighbour-yard-work';
import { readyStock } from './ready-stock';
import { neighbourWait } from './industries';
import { yardRouteFree } from './neighbour-yard-routes';
import { freightNeighbours } from './level-freight';
import { linkedPartner } from './linked-trip';
import { stationById } from './neighbour-stock';
import { requestFreight, transferBusyReason } from './freight-request';
import { stockTrain } from './freight-stock-train';
import {
  cancelNeighbourWagonRequest,
  coveredRequests,
} from './neighbour-wagon-requests';

export { readyStock } from './ready-stock';

type Station = NeighbourWagonRequest['neighbourId'];

function transferPlan(s: GameState, neighbourId: Station, ids: string[]) {
  if (
    !freightNeighbours(s).includes(neighbourId) ||
    linkedPartner(s, neighbourId)
  )
    throw Error('Keine Übergabe von diesem Nachbarn.');
  const ready = readyStock(s, neighbourId).map((w) => w.vehicle.id);
  if (
    !ids.length ||
    new Set(ids).size !== ids.length ||
    ids.some((id) => !ready.includes(id))
  )
    throw Error('Bereitstehende Wagen für die Übergabe wählen.');
  const reason = neighbourWait(neighbourId, s.time, s) ?? transferBusyReason(s);
  if (reason) throw Error(reason);
  const { stockIds } = stockTrain(s, neighbourId, ids);
  const yardTrack = departureTrack(s, neighbourId, ids);
  if (!yardTrack)
    throw Error(
      `Kein freies Aufnahmegleis in ${stationById(s.network, neighbourId)!.name}.`,
    );
  return { neighbourId, stockIds, yardTrack };
}

export function stockTransferReason(
  s: GameState,
  neighbourId: Station,
  ids: string[],
) {
  try {
    transferPlan(s, neighbourId, ids);
    return null;
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}

export function requestStockTransfer(
  s: GameState,
  neighbourId: Station,
  ids: string[],
) {
  const plan = transferPlan(s, neighbourId, ids);
  const covered = coveredRequests(s, neighbourId, ids);
  requestFreight(s, undefined, undefined, plan);
  for (const { id } of covered) cancelNeighbourWagonRequest(s, id);
}

function departureTrack(s: GameState, neighbourId: Station, ids: string[]) {
  const positions = s.transfers.parkedWagons.filter(
    (w) =>
      w.neighbourId === neighbourId && !w.move && ids.includes(w.vehicleId),
  );
  if (positions.length !== ids.length) return undefined;
  return neighbourYard(neighbourId)
    .filter(
      (g) =>
        g.roles.includes('receive') &&
        availableForStock(s, neighbourId, g, positions),
    )
    .slice(legacyOccupancy(s, neighbourId))
    .find((g) =>
      positions.every((w) => yardRouteFree(s, neighbourId, w.track, g.id)),
    )?.id;
}

function availableForStock(
  s: GameState,
  neighbourId: Station,
  track: YardTrack,
  positions: NeighbourWagonPlacement[],
) {
  const departing = positions
    .filter((w) => w.track === track.id)
    .reduce((n, w) => n + s.vehicles[w.vehicleId].length, 0);
  return (
    remainingYardLength(s, { neighbourId }, track.id) + departing >=
    track.length
  );
}
