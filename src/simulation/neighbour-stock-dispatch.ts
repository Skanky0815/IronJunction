import { branchAt } from './branch-station';
import { relayPlan, requestRelay } from './branch-transfer';
import type {
  GameState,
  NeighbourWagonPlacement,
  NeighbourWagonRequest,
} from '../shared/types';
import { neighbourYard, type YardTrack } from './neighbour-yard-layout';
import { legacyOccupancy } from './neighbour-yard';
import { remainingYardLength } from './neighbour-yard-work';
import { providedPlans, readyStock } from './ready-stock';
import { neighbourWait } from './industries';
import { yardRouteFree } from './neighbour-yard-routes';
import { freightNeighbours, freightPlan } from './level-freight';
import { classAssignment } from './locomotive-assignment';
import { foreignFreightModel } from './freight-locomotive';
import { linkedPartner } from './linked-trip';
import { stationById } from './neighbour-stock';
import { requestFreight, transferBusyReason } from './freight-request';
import {
  assignmentFor,
  freightLengthLimit,
  transferTrain,
} from './freight-stock-train';
import { freightBaggage } from './freight-fleet';
import { hasFreightCollection } from './freight-ready';
import { pendingPurchases } from './procurement';
import { COUPLER_GAP } from './track';
import { lineFor, serviceEngine } from './train-services';
import { clearDeliveredOrder } from './wagon-handover';
import {
  cancelNeighbourWagonRequest,
  coveredRequests,
} from './neighbour-wagon-requests';

export { readyStock, transferChoice } from './ready-stock';

type Station = NeighbourWagonRequest['neighbourId'];

function splitChoice(s: GameState, neighbourId: Station, ids: string[]) {
  const stock = readyStock(s, neighbourId).map((w) => w.id);
  const bought =
    freightPlan(s).handover === neighbourId
      ? pendingPurchases(s).map((p) => p.id)
      : [];
  const stockIds = ids.filter((id) => stock.includes(id));
  const purchaseIds = ids.filter((id) => bought.includes(id));
  const rest = ids.length - stockIds.length - purchaseIds.length;
  const provided = rest
    ? providedPlans(s, neighbourId)
        .filter((w) => ids.includes(w.id))
        .map((w) => w.plan)
    : [];
  if (new Set(ids).size !== ids.length || rest !== provided.length)
    throw Error('Bereitstehende Wagen für die Übergabe wählen.');
  return { stockIds, purchaseIds, provided };
}

export function transferService(s: GameState, neighbourId: Station) {
  const locomotive = serviceEngine(
    s,
    lineFor(s, 'freight'),
    transferAssignment(s, neighbourId) ?? assignmentFor(s),
  );
  return {
    service: [locomotive, freightBaggage(s)],
    limit: freightLengthLimit(
      s,
      branchAt(s, neighbourId) ? 'lindenau' : neighbourId,
    ),
  };
}

export function collectionReady(s: GameState, neighbourId: Station) {
  if (freightPlan(s).handover !== neighbourId) return false;
  const [locomotive, baggage] = transferService(s, neighbourId).service;
  const length = locomotive.length + baggage.length + COUPLER_GAP;
  return hasFreightCollection(s, length, undefined, locomotive);
}

function checkNeighbour(s: GameState, neighbourId: Station) {
  if (
    !freightNeighbours(s).includes(neighbourId) ||
    linkedPartner(s, neighbourId)
  )
    throw Error('Keine Übergabe von diesem Nachbarn.');
}

function transferPlan(s: GameState, neighbourId: Station, ids: string[]) {
  checkNeighbour(s, neighbourId);
  const choice = splitChoice(s, neighbourId, ids);
  const { stockIds, provided } = choice;
  if (!ids.length && !collectionReady(s, neighbourId))
    throw Error('Bereitstehende Wagen für die Übergabe wählen.');
  const reason =
    (stockIds.length || provided.length
      ? neighbourWait(neighbourId, s.time, s)
      : null) ?? transferBusyReason(s);
  if (reason) throw Error(reason);
  const assignment = transferAssignment(s, neighbourId);
  const deliveryOnly = ids.length > 0;
  const transfer = { neighbourId, ...choice, deliveryOnly };
  const train = transferTrain(s, transfer, assignment);
  const yardTrack = requiredTrack(s, neighbourId, stockIds);
  return {
    assignment,
    transfer: { ...transfer, stockIds: train.stockIds, yardTrack },
  };
}

function requiredTrack(s: GameState, neighbourId: Station, ids: string[]) {
  if (!ids.length) return undefined;
  const track = departureTrack(s, neighbourId, ids);
  if (track) return track;
  const { name } = stationById(s.network, neighbourId)!;
  const moving = s.transfers.parkedWagons.some(
    (w) => w.neighbourId === neighbourId && w.move,
  );
  throw Error(
    moving
      ? `In ${name} wird gerade rangiert. Gleich noch einmal versuchen.`
      : `Kein freies Aufnahmegleis in ${name}.`,
  );
}

function transferAssignment(s: GameState, neighbourId: Station) {
  return neighbourId === freightPlan(s).handover
    ? classAssignment(s, foreignFreightModel(s), s.freight?.locomotiveId)
    : undefined;
}

export function stockTransferReason(
  s: GameState,
  neighbourId: Station,
  ids: string[],
) {
  try {
    if (branchAt(s, neighbourId)) relayPlan(s, neighbourId, ids);
    else transferPlan(s, neighbourId, ids);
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
  if (branchAt(s, neighbourId)) return requestRelay(s, neighbourId, ids);
  const { assignment, transfer } = transferPlan(s, neighbourId, ids);
  const covered = coveredRequests(s, neighbourId, transfer.stockIds);
  const delivered = s.orders.filter(
    (o) => o.phase === 'collected' && transfer.stockIds.includes(o.vehicleId),
  );
  for (const order of delivered) clearDeliveredOrder(s, order);
  requestFreight(s, assignment, undefined, transfer);
  for (const { id } of covered) cancelNeighbourWagonRequest(s, id);
}

function departureTrack(s: GameState, neighbourId: Station, ids: string[]) {
  const positions = s.transfers.parkedWagons.filter(
    (w) =>
      w.neighbourId === neighbourId && !w.move && ids.includes(w.vehicleId),
  );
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
