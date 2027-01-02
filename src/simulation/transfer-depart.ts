import {
  districtReturnReason,
  dutyOfTrain,
  returnNumber,
} from './district-duty';
import { collectionReason } from './collection-run';
import { VISIT_ENGINE } from './collection-plan';
import { distributionReason } from './region-transfer';
import { linkedPartner, tripLink } from './linked-trip';
import { portalSide, requireNeighbourPortal } from './neighbour-connection';
import { wagonReleaseReason } from './wagon-handover';

import { localName } from './level-services';
import { discardTransferDraft, transferDraft } from './transfer-drafts';
import { dispatchTransfer } from './transfer-dispatch';
import { lineOfPortal } from './virtual-line-dispatch';
import { approveTransferFormation } from './transfer-formation';
import type { TransferFormationApproval } from '../shared/types';
import type {
  Consist,
  GameState,
  TrainRun,
  TransferTrip,
  TravelDirection,
} from '../shared/types';
import { cargoBusy } from './cargo';

import { driveTo } from './engine-drive-commands';
import { emit } from './engine-events';
import { automaticConsist } from './freight';
import { stationById } from './neighbour-stock';
import { hasLocomotive } from './engine-guards';
import { working } from './locomotive-condition';
import { exitGoal, portalById } from './portals';
import { ownVehicle } from './prices';
import { addEntry } from './timetable';
import { trainLabel } from './train-numbers';
import { applyCommand } from './engine';

const BASES = { Üb: 45000, Lz: 20000 } as const;
const CONTEXT = { automatic: false, prepared: false };

export function openTrip(s: GameState, locomotiveId: string) {
  return s.transfers.trips.find((t) => t.locomotiveId === locomotiveId) ?? null;
}

export function ownLocomotive(s: GameState, c: Consist) {
  const own = c.vehicleIds.filter(
    (id) => working(s.vehicles[id]) && ownVehicle(s.vehicles[id]),
  );
  return own.find((id) => s.vehicles[id].loan) ?? own[0];
}

function stateReason(s: GameState, c: Consist) {
  if (c.offstage) return 'Der Zug steht nicht in ' + localName(s) + '.';
  if (automaticConsist(s, c)) return 'Dieser Zug gehört zum Streckendienst.';
  if (c.speed !== 0 || c.target !== null || c.journey)
    return 'Zuerst anhalten.';
  if (c.service || cargoBusy(s, c)) return 'Arbeiten zuerst abschließen.';
  return null;
}

export function transferReason(s: GameState, c: Consist, neighbourId: string) {
  if (!stationById(s.network, neighbourId))
    return 'Unbekannter Nachbarbahnhof.';
  const loco = ownLocomotive(s, c);
  if (!loco)
    return hasLocomotive(s, c)
      ? 'Übergaben fahren nur mit einer eigenen, betriebsfähigen Lok.'
      : 'Übergaben fahren nur mit einer eigenen Lok.';
  const home = s.vehicles[loco].loan;
  if (home && home !== neighbourId)
    return `Die Abschlepplok gehört nach ${stationById(s.network, home)!.name}.`;
  if (openTrip(s, loco)) return 'Diese Lok fährt bereits eine Übergabe.';
  if (
    s.interlockingMode !== 'manual' &&
    transferDraft(s, loco)?.neighbourId === neighbourId
  )
    return 'Für die geplante Sonderfahrt auf manuelles Stellwerk wechseln.';
  return (
    districtReturnReason(s, c, neighbourId) ??
    wagonReason(s, c) ??
    stateReason(s, c)
  );
}

export function wagonReason(s: GameState, c: Consist) {
  const wagons = c.vehicleIds.filter(
    (id) => s.vehicles[id].kind !== 'locomotive',
  );
  return wagonReleaseReason(s, wagons);
}
export function directionOf(s: GameState, portalId: string): TravelDirection {
  return portalSide(s.network, portalById(s.network, portalId));
}

export function districtRun(s: GameState, number: number): TrainRun {
  s.transfers.serial++;
  return { category: 'Dg', number };
}

export function nextTrain(
  s: GameState,
  c: Consist,
  direction: TravelDirection,
) {
  const wagons = c.vehicleIds.some(
    (id) => s.vehicles[id].kind !== 'locomotive',
  );
  const category = wagons ? 'Üb' : 'Lz';
  s.transfers.serial++;
  const number =
    BASES[category] +
    (s.linked?.numberOffset ?? 0) +
    2 * s.transfers.serial +
    (direction === 'east' ? 1 : 0);
  return { number, category } as TrainRun;
}

export function announce(
  s: GameState,
  train: TrainRun,
  plannedArrival: number | null = null,
  plannedDeparture: number | null = null,
) {
  addEntry(s, {
    service: 'freight',
    ...train,
    plannedArrival,
    plannedDeparture,
    arrival: null,
    departure: null,
    stamped: null,
    stampable: null,
    stampPenalty: null,
  });
}

export function routeReason(s: GameState, c: Consist, neighbourId: string) {
  return (
    districtReturnReason(s, c, neighbourId) ??
    distributionReason(s, c.vehicleIds, neighbourId) ??
    collectionReason(s, c, neighbourId)
  );
}
export function departTransfer(
  s: GameState,
  consistId: string,
  neighbourId: string,
  approval?: TransferFormationApproval,
) {
  const c = s.consists.find((x) => x.id === consistId);
  if (!c) throw Error('Unbekannter Verband.');
  const reason =
    routeReason(s, c, neighbourId) ?? transferReason(s, c, neighbourId);
  if (reason) throw Error(reason);
  const duty = dutyOfTrain(s, c);
  const formation = approveTransferFormation(s, c, neighbourId, approval);
  const portalId = driveTransfer(s, c, neighbourId);
  const direction = directionOf(s, portalId);
  c.train = duty
    ? districtRun(s, returnNumber(s, duty))
    : nextTrain(s, c, direction);
  const trip = newTrip(s, c, neighbourId, portalId, direction, formation);
  useDraft(s, trip);
  announce(s, c.train, null, trip.draft?.departure ?? null);
  s.transfers.trips.push(trip);
  emit(
    s,
    `${trainLabel(c.train)} nach ${stationById(s.network, neighbourId)!.name} angemeldet.`,
  );
  dispatchTransfer(s, trip, c);
}

function useDraft(s: GameState, trip: TransferTrip) {
  const draft = transferDraft(s, trip.locomotiveId);
  if (
    trip.locomotiveId !== VISIT_ENGINE &&
    draft?.neighbourId === trip.neighbourId
  )
    trip.draft = draft;
  discardTransferDraft(s, trip.locomotiveId);
}

function newTrip(
  s: GameState,
  c: Consist,
  neighbourId: string,
  portalId: string,
  direction: TravelDirection,
  formation: TransferTrip['formation'],
): TransferTrip {
  const link = tripLink(s, neighbourId);
  return {
    ...(link ? { link } : {}),
    formation,
    id: `uebergabe-${s.transfers.serial}`,
    consistId: c.id,
    locomotiveId: ownLocomotive(s, c)!,
    neighbourId,
    portalId,
    direction,
    train: c.train!,
    phase: 'ordered',
    offered: !!link && s.interlockingMode === 'automatic',
    orderedAt: s.time,
    departedAt: null,
    arrivedAt: null,
    returnAt: null,
    waitReason: '',
  };
}

export function cancelTransfer(s: GameState, locomotiveId: string) {
  const trip = openTrip(s, locomotiveId);
  if (trip?.phase !== 'ordered')
    throw Error(
      'Nur eine noch nicht abgefahrene Übergabe lässt sich abmelden.',
    );
  const c = s.consists.find((x) => x.id === trip.consistId);
  const line = lineOfPortal(s, trip.portalId);
  line.accepted = line.accepted.filter((id) => id !== trip.consistId);
  s.transfers.trips = s.transfers.trips.filter((t) => t !== trip);
  s.timetable.entries = s.timetable.entries.filter(
    (e) => e.service !== 'freight' || e.number !== trip.train.number,
  );
  if (c) {
    delete c.train;
    if (c.journey || c.target !== null)
      applyCommand(s, { type: 'stop', consistId: c.id });
  }
  emit(s, `${trainLabel(trip.train)} abgemeldet.`);
}

function driveTransfer(s: GameState, c: Consist, neighbourId: string) {
  const consistId = c.id;
  const portal = requireNeighbourPortal(s.network, neighbourId, 'outbound');
  const goal = exitGoal(s.network, portal);
  const mode = c.movementMode;
  c.movementMode = 'train';
  try {
    driveTo(
      s,
      { type: 'driveTo', consistId, ...goal },
      CONTEXT,
      s.interlockingMode === 'automatic' && !linkedPartner(s, neighbourId),
    );
  } catch (error) {
    c.movementMode = mode;
    throw error;
  }
  return portal.id;
}

export function confirmTransferFormation(
  s: GameState,
  locomotiveId: string,
  approval: TransferFormationApproval,
) {
  const trip = openTrip(s, locomotiveId);
  if (trip?.phase !== 'ordered')
    throw Error('Nur angemeldete Übergaben erneut prüfen.');
  const c = s.consists.find((x) => x.id === trip.consistId)!;
  const reason = wagonReason(s, c) ?? stateReason(s, c);
  if (reason) throw Error(reason);
  const pathError = routeReason(s, c, trip.neighbourId);
  if (pathError) throw Error(pathError);
  const formation = approveTransferFormation(s, c, trip.neighbourId, approval);
  driveTransfer(s, c, trip.neighbourId);
  trip.formation = formation;
  trip.waitReason = '';
}
