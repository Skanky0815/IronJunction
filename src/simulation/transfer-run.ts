import {
  checkTransferFormation,
  settleTransferFormation,
} from './transfer-formation-departure';
import type { Consist, GameState, TransferTrip } from '../shared/types';
import { deliverToNeighbour, loadAtNeighbour } from './economy-wagons';
import { updateTransports } from './economy-transport';
import { emit } from './engine-events';
import { driverCall, radio, voiced } from './radio';
import { homeSignalOf, lineState } from './line-blocks';
import { stationById, vehiclesAt } from './neighbour-stock';
import { providePickupWagons } from './transfer-pickup';
import { atExit, portalById } from './portals';
import { recordArrival, recordDeparture } from './timetable';
import {
  approachSignal,
  archiveTraffic,
  enterTraffic,
  entryClear,
  entryWaitReason,
  trafficWait,
} from './traffic';
import { SIGNAL_STOP_DISTANCE } from './stop-distance';
import { trainLabel } from './train-numbers';
import { locate, routeTo } from './track';
import { followSetRouteFrom } from './journeys';
import { launchEntry } from './entry-speed';
import { lineArrival, lineWait } from './line-arrival';
import { entryReason } from './dispatcher';
import type { RadioTarget } from '../shared/types';
import type { VoiceLine } from '../shared/voice-lines';
import {
  enterAutomatically,
  NO_ENTRY_TRACK,
  stationHaltReached,
} from './transfer-entry';

function forwarded(neighbourId: string, to: string) {
  return (
    to === neighbourId || (neighbourId === 'lindenau' && to === 'westhafen')
  );
}

function deliverLoads(s: GameState, trip: TransferTrip, c: Consist) {
  for (const o of s.orders.filter(
    (o) =>
      c.vehicleIds.includes(o.vehicleId) &&
      o.phase === 'ready' &&
      o.operation === 'load' &&
      forwarded(trip.neighbourId, o.to),
  ))
    deliverToNeighbour(s, o);
  updateTransports(s);
}

function tryDepart(s: GameState, trip: TransferTrip, c: Consist) {
  if (c.journey || c.target !== null || c.speed !== 0) return;
  const portal = portalById(s.network, trip.portalId);
  if (!atExit(s.network, portal, locate(s.network, c.path, c.head))) return;
  if (!checkTransferFormation(s, trip, c)) return;
  if (!archiveTraffic(s, c, trip.portalId)) return;
  settleTransferFormation(s, trip, c);
  recordDeparture(s, 'freight', c);
  trip.phase = 'departed';
  trip.departedAt = s.time;
  emit(s, `${trainLabel(trip.train)} hat Falkenried verlassen.`);
}

function tryArrive(s: GameState, trip: TransferTrip, c: Consist) {
  const line = lineState(s, portalById(s.network, trip.portalId).lineId);
  if (line.trains.some((t) => t.consistId === c.id)) return;
  deliverLoads(s, trip, c);
  const name = stationById(s.network, trip.neighbourId)!.name;
  c.status = `Abgestellt · ${name}`;
  trip.phase = 'arrived';
  trip.arrivedAt = s.time;
  emit(s, `${trainLabel(trip.train)} in ${name} angekommen.`, 'success');
  provideAtNeighbour(s, trip);
}

export function provideAtNeighbour(s: GameState, trip: TransferTrip) {
  for (const v of vehiclesAt(s, trip.neighbourId))
    if (v.kind === 'wagon' && v.load <= 1e-6)
      loadAtNeighbour(s, v, trip.neighbourId);
  updateTransports(s);
  return providePickupWagons(s, trip);
}

function tryEnter(s: GameState, trip: TransferTrip, c: Consist) {
  const arrival = lineArrival(s, c, trip.portalId, 0, false, false);
  if (!arrival.arrived)
    return lineWait(s, trip, trainLabel(trip.train), arrival);
  const portal = portalById(s.network, trip.portalId);
  if (!entryClear(s, portal.id) || entryReason(s, c)) {
    trafficWait(
      s,
      trip,
      trainLabel(trip.train),
      entryWaitReason(s, portal.id, c),
    );
    return;
  }
  if (!enterTraffic(s, c, portal.id)) return;
  trip.phase = 'entering';
  trip.waitReason = '';
  tryApproach(s, trip, c);
  launchEntry(s.network, c, portal.id, arrival.speed);
}

function atHomeSignal(s: GameState, c: Consist, signalId: string) {
  const signal = s.network.signals.find((x) => x.id === signalId)!;
  const front = locate(s.network, c.path, c.head);
  const stop =
    signal.position.distance - signal.position.direction * SIGNAL_STOP_DISTANCE;
  return (
    front.edgeId === signal.position.edgeId &&
    Math.abs(front.distance - stop) < 1
  );
}

function handOver(
  s: GameState,
  trip: TransferTrip,
  c: Consist,
  [extra, status, message, line]: [RadioTarget[], string, string, VoiceLine],
) {
  recordArrival(s, 'freight', c);
  const call = voiced(driverCall(s, c, extra), line.id, line.vars);
  delete c.train;
  c.status = status;
  s.transfers.trips = s.transfers.trips.filter((t) => t !== trip);
  radio(s, call, message, 'success');
}

function handOverAtTrack(s: GameState, trip: TransferTrip, c: Consist) {
  const halt = stationHaltReached(s, c);
  if (!halt) return false;
  const track = s.network.edges[halt.position.edgeId].name;
  handOver(s, trip, c, [
    [],
    'Ziel erreicht',
    `Bin auf ${track} eingefahren und warte auf deine Anweisungen.`,
    { id: 'transfer-track', vars: { track } },
  ]);
  return true;
}

function homeSignal(s: GameState, trip: TransferTrip) {
  return homeSignalOf(s.network, portalById(s.network, trip.portalId));
}

function signalInFront(s: GameState, c: Consist) {
  const front = locate(s.network, c.path, c.head);
  return s.network.signals.find((sig) => {
    const ahead = (sig.position.distance - front.distance) * front.direction;
    return (
      sig.position.edgeId === front.edgeId &&
      sig.position.direction === front.direction &&
      ahead > 0 &&
      ahead <= SIGNAL_STOP_DISTANCE + 1
    );
  })?.id;
}

function handOverAtSignal(
  s: GameState,
  trip: TransferTrip,
  c: Consist,
  signalId: string,
) {
  handOver(s, trip, c, [
    [{ kind: 'signal', id: signalId }],
    `Wartet vor Signal ${signalId}`,
    `Stehe vor Signal ${signalId} und warte auf deine Anweisungen.`,
    { id: 'transfer-signal', vars: { signal: signalId } },
  ]);
}

function handOverAtRouteEnd(s: GameState, trip: TransferTrip, c: Consist) {
  const signal = s.network.signals.find((x) => x.id === homeSignal(s, trip))!;
  const stop =
    signal.position.distance - signal.position.direction * SIGNAL_STOP_DISTANCE;
  const front = locate(s.network, c.path, c.head);
  if (routeTo(s.network, front, signal.position.edgeId, stop)) return false;
  const ahead = signalInFront(s, c);
  if (ahead) {
    handOverAtSignal(s, trip, c, ahead);
    return true;
  }
  const track = s.network.edges[front.edgeId].name;
  handOver(s, trip, c, [
    [],
    'Ziel erreicht',
    `Bin auf ${track} eingefahren und warte auf deine Anweisungen.`,
    { id: 'transfer-track', vars: { track } },
  ]);
  return true;
}

function tryApproach(s: GameState, trip: TransferTrip, c: Consist) {
  const signalId = homeSignal(s, trip);
  if (c.target !== null || c.speed !== 0)
    return followSetRouteFrom(s, c, signalId);
  if (handOverAtTrack(s, trip, c)) return;
  const automatic = s.interlockingMode === 'automatic';
  if (automatic && enterAutomatically(s, trip, c)) return;
  if (!automatic && handOverAtRouteEnd(s, trip, c)) return;
  if (!atHomeSignal(s, c, signalId))
    return void approachSignal(s, c, trip, trainLabel(trip.train), signalId);
  if (automatic)
    return trafficWait(s, trip, trainLabel(trip.train), NO_ENTRY_TRACK);
  handOverAtSignal(s, trip, c, signalId);
}

const STEPS = {
  ordered: tryDepart,
  departed: tryArrive,
  arrived: () => {},
  returning: tryEnter,
  entering: tryApproach,
};

export function tickTransfers(s: GameState) {
  for (const trip of [...s.transfers.trips]) {
    const c = s.consists.find((x) => x.id === trip.consistId);
    if (c && (trip.phase !== 'ordered' || checkTransferFormation(s, trip, c)))
      STEPS[trip.phase](s, trip, c);
  }
}
