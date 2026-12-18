import { awaitingTransfer } from './district-gate';
import { warnOnEntry } from './route-advice';
import {
  configureCounterPassenger,
  passengerPlatform,
  nextCrossingDue,
  counterTrainNumber,
} from './passenger-crossings';
import { SIGNAL_STOP_DISTANCE } from './stop-distance';
import { inServiceHours } from './service-day';
import { reportSignalHalt, targetName } from './signal-report';
import { lineArrival, lineWait } from './line-arrival';
import { lineTrainOf } from './virtual-line';
import type { Consist, GameState, PassengerStop } from '../shared/types';
import { holdForDoors, openDoors } from './passenger-doors';
import { emit } from './engine-events';
import { passengerFleet } from './world';
import { locomotiveShort, replenish } from './locomotive-classes';
import { trainLabel } from './train-numbers';
import {
  announceTrain,
  nextSlot,
  recordArrival,
  recordDeparture,
} from './timetable';
import { admitted } from './dispatching';
import { entryPrecedence } from './dispatcher';
import {
  serviceLines,
  serviceLocomotive,
  type LocomotiveAssignment,
} from './train-services';
import { locate } from './track';
import { exchangeBaggage, PASSENGER_BAGGAGE } from './passenger-baggage';
import { applyNextFormation, PASSENGER_COACHES } from './passenger-formation';
import { atExit, exitGoal, offstageAt, portalById, travelOf } from './portals';
import { homeSignalOf } from './line-blocks';
import { missStop, passengerStop, retarget } from './passenger-stop';
import { serviceEntry, serviceExit } from './service-portals';
import { neighbourOf } from './neighbours';
import {
  approachSignal,
  archiveTraffic,
  dispatchTraffic,
  enterTraffic,
  entryWaitReason,
  releaseTraffic,
  launchArrival,
  trafficWait,
} from './traffic';

export const PASSENGER_DWELL = serviceLines.passenger.dwell;
export const passengerLabels = {
  scheduled: 'Personenzug wartet auf die nächste Fahrt',
  approaching: 'Fährt bis zum Einfahrsignal',
  atSignal: 'Wartet auf Einfahrt',
  arriving: 'Fährt zum Bahnsteig',
  boarding: 'Fahrgastwechsel und Gepäckwechsel am Bahnsteig',
  departing: 'Fährt ab',
};
export { PASSENGER_COACHES };
type Passenger = NonNullable<GameState['passenger']>;
type Front = ReturnType<typeof locate>;
function createPassengerTrain(
  s: GameState,
  enabled: boolean,
  interval: number,
  assignment: LocomotiveAssignment,
) {
  const locomotive = serviceLocomotive(
    s.vehicles,
    serviceLines.passenger,
    assignment,
  );
  Object.assign(s.vehicles, passengerFleet(s.vehicles, s.seed), {
    [locomotive.id]: locomotive,
  });
  s.consists.push({
    id: 'personenzug',
    ...offstageAt(serviceEntry(s.network, 'passenger', 'west')),
    movementMode: 'train',
    vehicleIds: [locomotive.id, PASSENGER_BAGGAGE, ...PASSENGER_COACHES],
    target: null,
    speed: 0,
    acceleration: 0,
    stopReason: 'destination',
    status: 'Bereit · Lindenau',
  });
  s.passenger = initialPassengerState(s, enabled, interval, locomotive.id);
}
function initialPassengerState(
  s: GameState,
  enabled: boolean,
  interval: number,
  locomotiveId: string,
): Passenger {
  return {
    locomotiveId,
    enabled,
    interval,
    nextDue: s.time,
    availableAt: s.time,
    visit: 0,
    completedVisits: 0,
    stops: 0,
    direction: 'westbound',
    phase: 'scheduled',
    consistId: 'personenzug',
    dwellRemaining: 0,
    cooldown: 0,
    waitReason: '',
  };
}
export function configurePassenger(
  s: GameState,
  enabled: boolean,
  interval: number,
  assignment: LocomotiveAssignment = serviceLines.passenger.locomotive,
) {
  if (!Number.isInteger(interval) || interval < 60 || interval > 7200)
    throw Error('Ungültiger Personenzugtakt.');
  if (!s.passenger) createPassengerTrain(s, enabled, interval, assignment);
  else {
    s.passenger.enabled = enabled;
    s.passenger.interval = interval;
    s.passenger.nextDue = s.time + interval;
  }
  configureCounterPassenger(s);
  emit(
    s,
    enabled
      ? `${locomotiveShort(s.vehicles[s.passenger!.locomotiveId])} mit vier Abteilwagen und Pw3: Takt ${interval / 60} Betriebsminuten.`
      : 'Weitere Personenzugfahrten ausgesetzt; die laufende Fahrt wird beendet.',
  );
}
function who(s: GameState, p: Passenger) {
  const c = s.consists.find((c) => c.id === p.consistId);
  return trainLabel(c?.train) || 'Personenzug';
}
function setPhase(s: GameState, p: Passenger, phase: Passenger['phase']) {
  p.phase = phase;
  p.waitReason = '';
  emit(
    s,
    phase === 'scheduled'
      ? passengerLabels[phase]
      : `${who(s, p)}: ${passengerLabels[phase]}`,
  );
}
function passengerCooledDown(p: Passenger, dt: number) {
  if (p.phase === 'boarding')
    p.dwellRemaining = Math.max(0, p.dwellRemaining - dt);
  p.cooldown = Math.max(0, p.cooldown - dt);
  if (p.cooldown > 1e-7) return false;
  p.cooldown = 2;
  return true;
}
function destinationOf(s: GameState, p: Passenger) {
  return neighbourOf(
    s.network,
    serviceExit(s.network, 'passenger', travelOf(p.direction)).lineId,
  ).name;
}
function announcePassenger(s: GameState, p: Passenger, c: Consist) {
  if (c.train) return;
  const direction = travelOf(p.direction);
  const entry = announceTrain(s, 'passenger', c, direction, p.nextDue);
  if (p.consistId === s.counterPassenger?.consistId) {
    entry.number = counterTrainNumber(p.nextDue);
    c.train!.number = entry.number;
  }
}
function passengerDue(s: GameState, p: Passenger, c: Consist) {
  const train = lineTrainOf(s, c.id);
  if (train) return train.direction === 'inbound';
  if (!p.enabled || s.time < p.nextDue || s.time < p.availableAt) return false;
  return inServiceHours(s.time);
}
function startPassengerVisit(s: GameState, p: Passenger, c: Consist) {
  if (awaitingTransfer(s, c)) return;
  if (!passengerDue(s, p, c)) return;
  if (!s.district || p.direction === 'westbound') applyNextFormation(s, p);
  announcePassenger(s, p, c);
  const side = serviceEntry(s.network, 'passenger', travelOf(p.direction)).id;
  const arrival = lineArrival(s, c, side, Math.max(p.nextDue, p.availableAt));
  if (!arrival.arrived) return lineWait(s, p, who(s, p), arrival);
  const reason = entryPrecedence(s, 'passenger', side);
  if (reason || !enterTraffic(s, c, side)) {
    trafficWait(s, p, who(s, p), reason ?? entryWaitReason(s, side, c));
    return;
  }
  admitted(s, 'passenger');
  beginPassengerVisit(s, p, c, side);
  warnOnEntry(s, c);
  launchArrival(s, c, side, arrival);
}
function beginPassengerVisit(
  s: GameState,
  p: Passenger,
  c: Consist,
  side: string,
) {
  preparePassengerVehicles(s, p, c);
  p.visit++;
  p.nextDue =
    p.consistId === s.counterPassenger?.consistId
      ? nextCrossingDue(s.time)
      : s.district
        ? p.nextDue + p.interval
        : nextSlot(p.nextDue, p.interval, s.time);
  setPhase(s, p, 'atSignal');
  enterPlatform(s, p, c, passengerStop(s, p));
  if (c.target !== null) return;
  setPhase(s, p, 'approaching');
  approachSignal(
    s,
    c,
    p,
    who(s, p),
    homeSignalOf(s.network, portalById(s.network, side)),
  );
}
function preparePassengerVehicles(s: GameState, p: Passenger, c: Consist) {
  c.vehicleIds = [
    p.locomotiveId,
    ...c.vehicleIds.filter((id) => id !== p.locomotiveId),
  ];
  replenish(s.vehicles[p.locomotiveId]);
  for (const id of c.vehicleIds)
    s.vehicles[id].destination = destinationOf(s, p);
}
function arriveAtPlatform(
  s: GameState,
  p: Passenger,
  c: Consist,
  front: Front,
  platformStop: PassengerStop,
) {
  if (
    p.phase !== 'arriving' ||
    front.edgeId !== platformStop.edgeId ||
    Math.abs(front.distance - platformStop.distance) >= 0.1
  )
    return;
  recordArrival(s, 'passenger', c);
  if (!platformStop.platform) return passStop(s, p, c);
  p.stops++;
  p.dwellRemaining = PASSENGER_DWELL;
  openDoors(c);
  setPhase(s, p, 'boarding');
  c.status = 'Fahrgastwechsel und Gepäckwechsel';
  emit(s, `${who(s, p)}: ${exchangeBaggage(s, p)}`);
}
function passStop(s: GameState, p: Passenger, c: Consist) {
  missStop(s, p, c);
  setPhase(s, p, 'departing');
  c.status = 'Abfahrbereit · Halt entfallen';
}
function approachHomeSignal(
  s: GameState,
  p: Passenger,
  c: Consist,
  front: Front,
) {
  const home = homeSignalOf(
    s.network,
    serviceEntry(s.network, 'passenger', travelOf(p.direction)),
  );
  const signal = s.network.signals.find((sig) => sig.id === home)!;
  const before =
    signal.position.distance - signal.position.direction * SIGNAL_STOP_DISTANCE;
  if (
    front.edgeId !== signal.position.edgeId ||
    Math.abs(front.distance - before) > 0.1
  ) {
    approachSignal(s, c, p, who(s, p), signal.id);
    return;
  }
  setPhase(s, p, 'atSignal');
  reportSignalHalt(s, c, signal.id, targetName(s, passengerStop(s, p)));
}
function enterPlatform(
  s: GameState,
  p: Passenger,
  c: Consist,
  platformStop: PassengerStop,
) {
  if (s.interlockingMode === 'automatic' && !passengerPlatform(s, p))
    return trafficWait(s, p, who(s, p), 'Kein passendes Bahnsteiggleis frei.');
  retarget(c, platformStop);
  p.stop = platformStop;
  dispatchTraffic(
    s,
    c,
    p,
    who(s, p),
    platformStop.edgeId,
    platformStop.distance,
    'train',
  );
  if (
    c.target !== null &&
    s.reservations.find((r) => r.consistId === c.id)?.phase === 'active'
  )
    setPhase(s, p, 'arriving');
}
function finishPassengerVisit(s: GameState, p: Passenger, c: Consist) {
  p.completedVisits++;
  p.availableAt = s.time;
  p.direction =
    p.consistId === s.counterPassenger?.consistId
      ? 'eastbound'
      : p.direction === 'westbound'
        ? 'eastbound'
        : 'westbound';
  delete p.stop;
  openDoors(c);
  setPhase(s, p, 'scheduled');
  c.status = 'Außerhalb · nächste Personenzugfahrt';
}
function departPassenger(s: GameState, p: Passenger, c: Consist, front: Front) {
  const portal = serviceExit(s.network, 'passenger', travelOf(p.direction));
  const goal = exitGoal(s.network, portal);
  if (!atExit(s.network, portal, front)) {
    dispatchTraffic(s, c, p, who(s, p), goal.edgeId, goal.distance, 'train');
    return;
  }
  if (!archiveTraffic(s, c, portal.id)) {
    trafficWait(
      s,
      p,
      who(s, p),
      'Personenzug muss die Streckengrenze vollständig räumen.',
    );
    return;
  }
  finishPassengerVisit(s, p, c);
}
function advancePassenger(
  s: GameState,
  p: Passenger,
  c: Consist,
  front: Front,
  platformStop: PassengerStop,
) {
  if (p.phase === 'arriving' && c.signalWait) setPhase(s, p, 'atSignal');
  if (p.phase === 'approaching') approachHomeSignal(s, p, c, front);
  else if (p.phase === 'atSignal') enterPlatform(s, p, c, platformStop);
  else if (p.phase === 'boarding') {
    if (p.dwellRemaining > 0) return;
    setPhase(s, p, 'departing');
    c.status = 'Abfahrbereit';
  } else if (p.phase === 'departing') departPassenger(s, p, c, front);
}
export function tickPassenger(s: GameState, dt: number) {
  for (const p of [s.passenger, s.counterPassenger]) {
    if (!p) continue;
    tickPassengerTrain(s, p, dt);
    if (p.phase !== 'departing') continue;
    const c = s.consists.find((c) => c.id === p.consistId)!;
    if (c.target === null || c.doorHold !== undefined) continue;
    holdForDoors(s, c);
    recordDeparture(s, 'passenger', c);
  }
}
function tickPassengerTrain(s: GameState, p: Passenger, dt: number) {
  const c = s.consists.find((c) => c.id === p.consistId)!;
  if (!passengerCooledDown(p, dt)) return;
  if (p.phase === 'scheduled') return startPassengerVisit(s, p, c);
  const r = s.reservations.find((r) => r.consistId === c.id);
  if (p.phase === 'atSignal' && r?.phase === 'active')
    setPhase(s, p, 'arriving');
  if (c.target !== null) {
    if (r?.phase === 'active') p.waitReason = '';
    return;
  }
  const front = locate(s.network, c.path, c.head);
  const platformStop = passengerStop(s, p);
  arriveAtPlatform(s, p, c, front, platformStop);
  if (!releaseTraffic(s, c)) return;
  advancePassenger(s, p, c, front, platformStop);
}
