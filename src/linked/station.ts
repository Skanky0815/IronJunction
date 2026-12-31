import { receivePassages } from '../simulation/linked-schedule';
import type {
  Passage,
  LineRequest,
  LineTransfer,
} from '../shared/linked-types';
import type { GameState, TransferTrip } from '../shared/types';
import { FIXED_DT, tick } from '../simulation/engine';
import { linkedArrivals, linkedHalt } from '../simulation/linked-trip';
import { requireNeighbourPortal } from '../simulation/neighbour-connection';
import { offstageAt } from '../simulation/portals';
import { entryClear } from '../simulation/traffic';
import {
  exportTrain,
  removeTrain,
  revokeAcceptance,
  sameTrain,
} from './train-export';
import { cargoIssue, importTrain } from './train-import';

type Pending = Extract<LineRequest, { type: 'offer' | 'depart' }>;

export type LinkedStation = {
  id: string;
  partner: string;
  tick: number;
  serial: number;
  state: GameState;
  known: LineTransfer[];
  applied: string[];
  answers: Record<string, 'accept' | 'refuse'>;
  outgoing: { id: string; tripId: string; request: Pending }[];
  entering: string[];
};

export function linkedStation(
  id: string,
  partner: string,
  state: GameState,
): LinkedStation {
  return {
    id,
    partner,
    tick: 0,
    serial: 0,
    state,
    known: [],
    applied: [],
    answers: {},
    outgoing: [],
    entering: [],
  };
}

function learn(station: LinkedStation, view: LineTransfer[]) {
  const index = new Map(station.known.map((t) => [t.id, t]));
  for (const t of view) {
    const known = index.get(t.id);
    if (!known) {
      const copy = structuredClone(t);
      station.known.push(copy);
      index.set(t.id, copy);
    } else if (t.revision > known.revision)
      Object.assign(known, structuredClone(t));
  }
}

function tripOf(station: LinkedStation, tripId: string) {
  return station.state.transfers.trips.find((t) => t.id === tripId);
}

function applyDeparture(station: LinkedStation, t: LineTransfer) {
  removeTrain(station.state, t.train, station.id, t.to);
  station.outgoing = station.outgoing.filter((o) => o.id !== t.id);
}

function applyEntry(station: LinkedStation, t: LineTransfer) {
  importTrain(station.state, t.train, station.id, t.from);
  station.entering = station.entering.filter((id) => id !== t.id);
}

function applyMoves(station: LinkedStation) {
  const applied = new Set(station.applied);
  const due = station.known
    .filter((t) =>
      t.from === station.id
        ? t.phase === 'departed' || t.phase === 'entered'
        : t.phase === 'entered',
    )
    .filter((t) => !applied.has(t.id))
    .sort((a, b) => a.order - b.order);
  for (const t of due) {
    if (t.from === station.id) applyDeparture(station, t);
    else applyEntry(station, t);
    station.applied.push(t.id);
  }
}

function openOffer(station: LinkedStation, trip: TransferTrip) {
  const id = `${station.id}-${++station.serial}`;
  const { partner, state } = station;
  station.outgoing.push({
    id,
    tripId: trip.id,
    request: {
      type: 'offer',
      id,
      station: station.id,
      to: partner,
      train: exportTrain(state, trip, station.id),
    },
  });
}

function offerTrips(station: LinkedStation) {
  for (const trip of station.state.transfers.trips)
    if (
      trip.link &&
      trip.phase === 'ordered' &&
      trip.offered &&
      !station.outgoing.some((o) => o.tripId === trip.id)
    )
      openOffer(station, trip);
}

function refused(station: LinkedStation, id: string, trip?: TransferTrip) {
  station.outgoing = station.outgoing.filter((o) => o.id !== id);
  if (!trip) return;
  Object.assign(trip.link!, {
    accepted: false,
    ready: false,
    departing: false,
  });
  revokeAcceptance(station.state, trip);
  trip.offered = false;
  trip.waitReason = 'Keine Zusage vom Mitspieler. Fahrt neu anbieten.';
}

function outgoingRequest(
  station: LinkedStation,
  open: LinkedStation['outgoing'][number],
): LineRequest[] {
  const trip = tripOf(station, open.tripId);
  const phase = station.known.find((t) => t.id === open.id)?.phase;
  if (phase === 'refused' || phase === 'withdrawn') {
    refused(station, open.id, trip);
    return [];
  }
  if (!phase) return [open.request];
  if (!trip) return [{ type: 'withdraw', id: open.id, station: station.id }];
  if (phase === 'accepted') trip.link!.accepted = true;
  if (phase === 'accepted' && trip.link!.ready && !trip.link!.departing) {
    const { id } = open;
    const train = exportTrain(station.state, trip, station.id);
    if (!sameTrain(open.request.train, train))
      return [{ type: 'withdraw', id, station: station.id }];
    trip.link!.departing = true;
    open.request = { type: 'depart', id, station: station.id, train };
  }
  return open.request.type === 'depart' ? [open.request] : [];
}

export function entryPossible(station: LinkedStation, t: LineTransfer) {
  const { state, partner } = station;
  const portal = requireNeighbourPortal(state.network, partner, 'inbound');
  if (!entryClear(state, portal.id)) return false;
  if (state.interlockingMode === 'manual') return true;
  const arrivals = linkedArrivals(state, partner);
  const length = t.train.vehicles.reduce((sum, v) => sum + v.length, 0);
  const probe = {
    ...offstageAt(portal, length),
    id: t.id,
    vehicleIds: t.train.vehicles.map((v) => v.id),
  };
  const vehicles = { ...state.vehicles };
  for (const v of t.train.vehicles) vehicles[v.id] = v;
  return !!linkedHalt(
    { ...state, vehicles },
    probe as Parameters<typeof linkedHalt>[1],
    arrivals,
  );
}

function incomingRequest(
  station: LinkedStation,
  t: LineTransfer,
): LineRequest[] {
  const answer = station.answers[t.id];
  const request = { id: t.id, station: station.id };
  if (t.phase === 'offered' && answer) return [{ ...request, type: answer }];
  if (t.phase !== 'departed') return [];
  if (station.entering.includes(t.id)) return [{ ...request, type: 'enter' }];
  if (station.tick < t.arrivesAt! || !entryPossible(station, t)) return [];
  station.entering.push(t.id);
  return [{ ...request, type: 'enter' }];
}

export function exchange(
  station: LinkedStation,
  view: LineTransfer[],
  passages: Passage[] = [],
): LineRequest[] {
  receivePassages(station.state, passages);
  if (view.length) {
    learn(station, view);
    applyMoves(station);
  }
  offerTrips(station);
  return [
    ...(station.state.linked?.pending ?? []),
    ...[...station.outgoing].flatMap((o) => outgoingRequest(station, o)),
    ...station.known
      .filter((t) => t.to === station.id)
      .flatMap((t) => incomingRequest(station, t)),
  ];
}

export function openOffers(station: LinkedStation) {
  return station.known.filter(
    (t) => t.to === station.id && t.phase === 'offered',
  );
}

export function answerOffer(
  station: LinkedStation,
  id: string,
  answer: 'accept' | 'refuse',
) {
  const offer = openOffers(station).find((t) => t.id === id);
  if (!offer) throw Error('Dieses Angebot ist nicht mehr offen.');
  const issue = answer === 'accept' && cargoIssue(station.state, offer.train);
  if (issue) throw Error(issue);
  station.answers[id] = answer;
}

export function advanceTo(station: LinkedStation, target: number) {
  station.state.paused = false;
  for (; station.tick < target; station.tick++) tick(station.state, FIXED_DT);
}

export function commitment(station: LinkedStation) {
  return JSON.stringify([
    (station.state.linked?.pending ?? []).map((p) => p.id),
    station.state.linked?.receipts,
    station.applied,
    station.entering,
    station.outgoing.map((o) => `${o.id}:${o.request.type}`),
    station.answers,
  ]);
}
