import { districtDuty } from './district-duty';
import { arriveImport, continueReturn } from './district-return';
import { driveOffstage } from './line-supplies';
import { inboundRun } from './line-run';
import { completeCollection } from './collection-run';
import { VISIT_ENGINE } from './collection-plan';
import { isDistributor } from '../levels/regions';
import { deliverGroup } from './region-transfer';
import { linkedHaltReached } from './linked-trip';
import { localName } from './level-services';
import { forwarded } from './level-freight';
import { yardRouteFree } from './neighbour-yard-routes';
import { tickNeighbourDelivery } from './neighbour-yard-work';
import { tryPlannedReturn } from './transfer-auto-return';
import { markReturnDeparture, setOutWagons } from './transfer-return';
import { releaseLocomotives, retireLoan } from './neighbour-depot';
import {
  acceptRescue,
  blockedRescue,
  handOverAtSignal,
} from './rescue-arrival';
import { neighbourWait } from './industries';
import { dispatchTransfer } from './transfer-dispatch';
import { signalName } from '../shared/signal-labels';
import {
  checkTransferFormation,
  settleTransferFormation,
} from './transfer-formation-departure';
import type { Consist, GameState, TransferTrip } from '../shared/types';
import { loadAtNeighbour } from './economy-wagons';
import { updateTransports } from './economy-transport';
import { emit } from './engine-events';
import { driverCall, radio, voiced } from './radio';
import { homeSignalOf, lineState } from './line-blocks';
import { stationById, vehiclesAt } from './neighbour-stock';
import { providePickupWagons } from './transfer-pickup';
import { atExit, portalById } from './portals';
import { recordArrival, recordDeparture } from './timetable';
import {
  handOverForShunting,
  approachSignal,
  archiveTraffic,
  clearedStation,
  enterTraffic,
  entryClear,
  entryWaitReason,
  trafficQuiet,
  trafficWait,
} from './traffic';
import { SIGNAL_STOP_DISTANCE } from './stop-distance';
import { trainLabel } from './train-numbers';
import { locate } from './track';
import { followSetRouteFrom } from './journeys';
import { launchEntry } from './entry-speed';
import { lineArrival, lineWait } from './line-arrival';
import { entryReason } from './dispatcher';
import { beforeSignal, entryGoal, tooShortTrack } from './manual-entry';
import { reportSignalHalt } from './signal-report';
import {
  enterAutomatically,
  NO_ENTRY_TRACK,
  stationHaltReached,
} from './transfer-entry';

function arrivingLoads(s: GameState, trip: TransferTrip, c: Consist) {
  return s.orders.filter(
    (o) =>
      c.vehicleIds.includes(o.vehicleId) &&
      o.phase === 'ready' &&
      o.operation === 'load' &&
      forwarded(s, trip.neighbourId, o.to),
  );
}

function tryDepart(s: GameState, trip: TransferTrip, c: Consist) {
  if (!dispatchTransfer(s, trip, c)) return;
  if (c.journey || c.target !== null || c.speed !== 0) return;
  const portal = portalById(s.network, trip.portalId);
  if (!atExit(s.network, portal, locate(s.network, c.path, c.head))) return;
  if (!checkTransferFormation(s, trip, c)) return;
  if (trip.link) {
    trip.link.ready = clearedStation(s, c, trip.portalId);
    return;
  }
  if (!archiveTraffic(s, c, trip.portalId)) return;
  settleTransferFormation(s, trip, c);
  recordDeparture(s, 'freight', c);
  trip.phase = 'departed';
  trip.waitReason = '';
  trip.departedAt = s.time;
  if (trip.train.category === 'Dg')
    districtDuty(s, trip.locomotiveId)!.visit!.departure = s.time;
  emit(s, `${trainLabel(trip.train)} hat ${localName(s)} verlassen.`);
}

function tryArrive(s: GameState, trip: TransferTrip, c: Consist) {
  const line = lineState(s, portalById(s.network, trip.portalId).lineId);
  if (line.trains.some((t) => t.consistId === c.id)) return;
  if (trip.train.category === 'Dg') return continueReturn(s, trip, c);
  const tracks = trip.tracks;
  if (
    tracks?.setOut &&
    !yardRouteFree(s, trip.neighbourId, tracks.receiving, tracks.setOut)
  )
    return trafficWait(
      s,
      trip,
      trainLabel(trip.train),
      'Rangierweg zum Absetzgleis belegt.',
    );
  const separate = trip.draft && !isDistributor(s);
  const loads = separate ? [] : arrivingLoads(s, trip, c);
  const light = !!s.vehicles[trip.locomotiveId].loan && !loads.length;
  const wait = separate || light ? null : deliverGroup(s, trip, loads);
  if (wait) return trafficWait(s, trip, trainLabel(trip.train), wait);
  if (trip.locomotiveId === VISIT_ENGINE) return completeCollection(s, c, trip);
  finishOutwardTrip(s, trip, c);
}

function finishOutwardTrip(s: GameState, trip: TransferTrip, c: Consist) {
  trip.waitReason = '';
  releaseLocomotives(s, trip, c);

  if (trip.tracks?.setOut) setOutWagons(s, trip, c);
  updateTransports(s);
  const name = stationById(s.network, trip.neighbourId)!.name;
  c.status = `Abgestellt · ${name}`;
  trip.phase = 'arrived';
  trip.arrivedAt = s.time;
  if (trip.draft) recordArrival(s, 'freight', c);
  emit(s, `${trainLabel(trip.train)} in ${name} angekommen.`, 'success');
  if (s.vehicles[trip.locomotiveId].loan) return retireLoan(s, trip, c);
  if (!trip.draft) provideAtNeighbour(s, trip);
}

export function provideAtNeighbour(s: GameState, trip: TransferTrip) {
  const wait = neighbourWait(trip.neighbourId, s.time, s);
  if (wait) throw Error(wait);
  if (trip.draft?.need) return providePickupWagons(s, trip);
  for (const v of vehiclesAt(s, trip.neighbourId))
    if (v.kind === 'wagon' && v.load <= 1e-6)
      loadAtNeighbour(s, v, trip.neighbourId);
  updateTransports(s);
  return providePickupWagons(s, trip);
}

function tryEnter(s: GameState, trip: TransferTrip, c: Consist) {
  const dg = trip.train.category === 'Dg';
  const arrival = lineArrival(s, c, trip.portalId, trip.readyAt ?? 0);
  if (trip.draft) markReturnDeparture(s, trip, c, arrival.arrived);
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
  if (dg)
    driveOffstage(
      s,
      c,
      inboundRun(s, c, portal.id, trip.formation.brakemen),
      'auf der Einfahrt',
    );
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

function endTrip(s: GameState, trip: TransferTrip, c: Consist) {
  recordArrival(s, 'freight', c);
  delete c.train;
  c.status = 'Ziel erreicht';
  if (trip.train.category === 'Dg') arriveImport(s, trip, c);
  s.transfers.trips = s.transfers.trips.filter((t) => t !== trip);
}

function handOverAtTrack(s: GameState, trip: TransferTrip, c: Consist) {
  const edgeId = trip.link
    ? linkedHaltReached(s, trip, c)
    : stationHaltReached(s, c)?.position.edgeId;
  if (!edgeId) return false;
  if (!handOverForShunting(s, c, trip)) return true;
  const track = s.network.edges[edgeId].name;
  const call = voiced(driverCall(s, c), 'transfer-track', { track });
  if (s.vehicles[trip.locomotiveId].loan) acceptRescue(s, c);
  else endTrip(s, trip, c);
  radio(
    s,
    call,
    `Bin auf ${track} eingefahren und warte auf deine Anweisungen.`,
    'success',
  );
  return true;
}

function homeSignal(s: GameState, trip: TransferTrip) {
  return homeSignalOf(s.network, portalById(s.network, trip.portalId));
}

function awaitEntry(
  s: GameState,
  trip: TransferTrip,
  c: Consist,
  signalId: string,
) {
  const goal = entryGoal(s, c, signalId);
  if (!goal) {
    const short = tooShortTrack(s, c, signalId);
    const status = `Wartet vor Signal ${signalName(s.network, signalId)}${short ? ` · ${short}` : ''}`;
    if (c.status !== status) reportSignalHalt(s, c, signalId, '');
    c.status = trip.waitReason = status;
    return;
  }
  const error = trafficQuiet(s, { type: 'driveTo', consistId: c.id, ...goal });
  if (error) trafficWait(s, trip, trainLabel(trip.train), error);
  else trip.waitReason = '';
}

function tryApproach(s: GameState, trip: TransferTrip, c: Consist) {
  const signalId = homeSignal(s, trip);
  if (c.target !== null || c.speed !== 0)
    return followSetRouteFrom(s, c, signalId);
  if (handOverAtTrack(s, trip, c)) return;
  const automatic = s.interlockingMode === 'automatic';
  if (automatic && !blockedRescue(s, trip, c))
    if (enterAutomatically(s, trip, c)) return;
  if (!automatic) {
    if (c.journey || c.stopReason === 'manual') return;
    const signal = beforeSignal(s, c);
    if (signal) return awaitEntry(s, trip, c, signal.id);
  }
  if (!atHomeSignal(s, c, signalId))
    return void approachSignal(s, c, trip, trainLabel(trip.train), signalId);
  if (handOverAtSignal(s, trip, c, signalId)) return;
  trafficWait(s, trip, trainLabel(trip.train), NO_ENTRY_TRACK);
}

const STEPS = {
  ordered: tryDepart,
  departed: tryArrive,
  arrived: tryPlannedReturn,
  returning: tryEnter,
  entering: tryApproach,
};

export function tickTransfers(s: GameState) {
  tickNeighbourDelivery(s);
  for (const trip of [...s.transfers.trips]) {
    const c = s.consists.find((x) => x.id === trip.consistId);
    if (trip.link?.departing) continue;
    if (c && (trip.phase !== 'ordered' || checkTransferFormation(s, trip, c)))
      STEPS[trip.phase](s, trip, c);
  }
}
