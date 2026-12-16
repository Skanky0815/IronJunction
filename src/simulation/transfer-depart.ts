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
import { departureReady } from './economy-wagons';
import { driveTo } from './engine-drive-commands';
import { emit } from './engine-events';
import { automaticConsist } from './freight';
import { stationById } from './neighbour-stock';
import { exitGoal, portalById, portalPoint } from './portals';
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
  return c.vehicleIds.find(
    (id) => s.vehicles[id].kind === 'locomotive' && ownVehicle(s.vehicles[id]),
  );
}

function stateReason(s: GameState, c: Consist) {
  if (c.offstage) return 'Der Zug steht nicht in Falkenried.';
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
  if (!loco) return 'Übergaben fahren nur mit einer eigenen Lok.';
  if (openTrip(s, loco)) return 'Diese Lok fährt bereits eine Übergabe.';
  if (
    s.interlockingMode !== 'manual' &&
    transferDraft(s, loco)?.neighbourId === neighbourId
  )
    return 'Für die geplante Sonderfahrt auf manuelles Stellwerk wechseln.';
  return wagonReason(s, c) ?? stateReason(s, c);
}

export function wagonReason(s: GameState, c: Consist) {
  const wagons = c.vehicleIds.filter(
    (id) => s.vehicles[id].kind !== 'locomotive',
  );
  if (wagons.some((id) => !departureReady(s, id)))
    return 'Wagenaufträge zuerst abschließen; nur abholbereite oder leere Wagen.';
  return null;
}

export function directionOf(s: GameState, portalId: string): TravelDirection {
  const xs = s.network.portals.map((p) => portalPoint(s.network, p).x);
  const middle = (Math.min(...xs) + Math.max(...xs)) / 2;
  return portalPoint(s.network, portalById(s.network, portalId)).x < middle
    ? 'west'
    : 'east';
}

export function nextTrain(
  s: GameState,
  c: Consist,
  direction: TravelDirection,
) {
  const category = c.vehicleIds.length > 1 ? 'Üb' : 'Lz';
  s.transfers.serial++;
  const number =
    BASES[category] + 2 * s.transfers.serial + (direction === 'east' ? 1 : 0);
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

export function departTransfer(
  s: GameState,
  consistId: string,
  neighbourId: string,
  approval?: TransferFormationApproval,
) {
  const c = s.consists.find((x) => x.id === consistId);
  if (!c) throw Error('Unbekannter Verband.');
  const reason = transferReason(s, c, neighbourId);
  if (reason) throw Error(reason);
  const formation = approveTransferFormation(s, c, neighbourId, approval);
  const portalId = driveTransfer(s, c, neighbourId);
  const direction = directionOf(s, portalId);
  c.train = nextTrain(s, c, direction);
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
  if (draft?.neighbourId === trip.neighbourId) trip.draft = draft;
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
  return {
    formation,
    id: `uebergabe-${s.transfers.serial}`,
    consistId: c.id,
    locomotiveId: ownLocomotive(s, c)!,
    neighbourId,
    portalId,
    direction,
    train: c.train!,
    phase: 'ordered',
    offered: false,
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
  const portalId = stationById(s.network, neighbourId)!.portalIds[0];
  const goal = exitGoal(s.network, portalById(s.network, portalId));
  const mode = c.movementMode;
  c.movementMode = 'train';
  try {
    driveTo(
      s,
      { type: 'driveTo', consistId, ...goal },
      CONTEXT,
      s.interlockingMode === 'automatic',
    );
  } catch (error) {
    c.movementMode = mode;
    throw error;
  }
  return portalId;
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
  const formation = approveTransferFormation(s, c, trip.neighbourId, approval);
  driveTransfer(s, c, trip.neighbourId);
  trip.formation = formation;
  trip.waitReason = '';
}
