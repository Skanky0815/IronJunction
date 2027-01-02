import { validDistrictTrip } from './save-district-visit';
import { validCalls } from './save-collection';
import { freightNeighbours } from '../simulation/level-freight';
import { neighbourPortal } from '../simulation/neighbour-connection';
import {
  validYardAssignment,
  validateNeighbourYards,
} from './save-neighbour-yard';
import { validTransferFormation } from './save-transfer-formation';
import type { GameState, TransferTrip } from '../shared/types';
import { stationById } from '../simulation/neighbour-stock';
import { ownVehicle } from '../simulation/prices';
import { validTrainRun } from '../simulation/train-numbers';
import { shape } from './save-shape';
import { validWagonNeed } from '../simulation/transfer-wagon-need';
import { validTransferDraft } from '../simulation/transfer-drafts';
import { LINE_MAX_TRAVEL_TIME } from '../simulation/line-run';

const PHASES = ['ordered', 'departed', 'arrived', 'returning', 'entering'];
const OUTSIDE = ['departed', 'arrived', 'returning'];
const BACK = ['returning', 'entering'];
const template = {
  id: '',
  consistId: '',
  locomotiveId: '',
  neighbourId: '',
  portalId: '',
  direction: '',
  train: { number: 0, category: '' },
  phase: '',
  offered: false,
  orderedAt: 0,
  departedAt: null,
  arrivedAt: null,
  returnAt: null,
  waitReason: '',
};

function invalidPlace(s: GameState, t: TransferTrip) {
  const c = s.consists.find((x) => x.id === t.consistId);
  const portal = neighbourPortal(
    s.network,
    t.neighbourId,
    BACK.includes(t.phase) ? 'inbound' : 'outbound',
  );
  return (
    !c ||
    !c.vehicleIds.includes(t.locomotiveId) ||
    portal?.id !== t.portalId ||
    OUTSIDE.includes(t.phase) !== (c.offstage === t.portalId)
  );
}

function invalidTimes(s: GameState, t: TransferTrip) {
  const departed = t.phase !== 'ordered',
    arrived = t.phase !== 'ordered' && t.phase !== 'departed',
    back = BACK.includes(t.phase);
  return (
    t.orderedAt > s.time ||
    departed !== (t.departedAt !== null) ||
    arrived !== (t.arrivedAt !== null) ||
    back !== (t.returnAt !== null) ||
    (back && t.returnAt! > s.time + LINE_MAX_TRAVEL_TIME + 1e-6) ||
    (t.readyAt !== undefined &&
      (!back || !(t.readyAt >= t.orderedAt && t.readyAt <= t.returnAt!))) ||
    (t.departedAt ?? t.orderedAt) < t.orderedAt ||
    (t.arrivedAt ?? s.time) > s.time
  );
}

function invalidTrip(s: GameState, t: TransferTrip) {
  const loco = s.vehicles[t.locomotiveId];
  return (
    !shape(t, template) ||
    !PHASES.includes(t.phase) ||
    !['east', 'west'].includes(t.direction) ||
    !validDistrictTrip(s, t) ||
    !validTrainRun(t.train, s) ||
    loco?.kind !== 'locomotive' ||
    !ownVehicle(loco) ||
    invalidPlace(s, t) ||
    invalidTimes(s, t) ||
    !validTransferFormation(s, t) ||
    !validCalls(s, t) ||
    !validYardAssignment(s, t) ||
    (t.draft !== undefined &&
      (!validTransferDraft(s, t.draft, t.orderedAt) ||
        t.draft.locomotiveId !== t.locomotiveId ||
        t.draft.neighbourId !== t.neighbourId))
  );
}

export function transferConsists(s: GameState) {
  return Array.isArray(s.transfers?.trips)
    ? s.transfers.trips.map((t) => t?.consistId)
    : [];
}

export function validateTransfers(s: GameState) {
  const trips = s.transfers.trips;
  const locos = trips.map((t) => t.locomotiveId);
  if (
    !Number.isInteger(s.transfers.serial) ||
    s.transfers.serial < trips.length ||
    new Set(locos).size !== locos.length ||
    trips.some((t) => invalidTrip(s, t))
  )
    throw Error('Ungültige Übergabefahrt.');
  validateDrafts(s);
  validateRequests(s);
  validateNeighbourYards(s);
  validatePickups(s);
}

function validateRequests(s: GameState) {
  const ids = new Set<string>();
  for (const request of s.transfers.wagonRequests) {
    if (
      !shape(request, { id: '', neighbourId: '' }) ||
      ids.has(request.id) ||
      !freightNeighbours(s).includes(request.neighbourId) ||
      !validWagonNeed(s, request.neighbourId, request.need)
    )
      throw Error('Ungültiger Wagenbedarf beim Nachbarn.');
    ids.add(request.id);
  }
}

function validateDrafts(s: GameState) {
  const ids = new Set(s.transfers.trips.map((t) => t.locomotiveId));
  for (const draft of s.transfers.drafts) {
    if (!validTransferDraft(s, draft) || ids.has(draft.locomotiveId))
      throw Error('Ungültiger Übergabeentwurf.');
    ids.add(draft.locomotiveId);
  }
}

const pickupTemplate = {
  id: 0,
  tripId: '',
  neighbourId: '',
  wagons: [{ slot: 0, classKey: '', brakeCab: false }],
};

const validSlots = (slots: number[]) =>
  slots.every((n) => Number.isInteger(n) && n >= 1) &&
  new Set(slots).size === slots.length;

function validatePickups(s: GameState) {
  const pickups = s.transfers.pickups;
  if (
    !Array.isArray(pickups) ||
    pickups.some(
      (p, i) =>
        !shape(p, pickupTemplate) ||
        !Number.isInteger(p.id) ||
        p.id <= (pickups[i - 1]?.id ?? 0) ||
        !p.wagons.length ||
        !validSlots(p.wagons.map((w) => w.slot)) ||
        !stationById(s.network, p.neighbourId),
    )
  )
    throw Error('Ungültige Wagenbereitstellung.');
}
