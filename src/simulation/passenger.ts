import { imminentMeeting } from './line-commitment';
import { addServiceFleet } from './service-stock';
import { beginStop } from './passenger-exchange';
import { startDirection } from './level-services';
import {
  completeVisit,
  moveRun,
  type Movement,
  enterService,
} from './run-cycle';
import {
  configureCounterPassenger,
  passengerPlatform,
  nextCrossingDue,
  counterTrainNumber,
} from './passenger-crossings';
import { SIGNAL_STOP_DISTANCE } from './stop-distance';
import { reportSignalHalt, targetName } from './signal-report';
import type { Consist, GameState, PassengerStop } from '../shared/types';
import { holdForDoors, openDoors } from './passenger-doors';
import { announceDispatch } from './through-announce';
import { routeFor } from './district-plan';
import { announcementDue, nextDispatch, specialGap } from './special-trains';
import { emit } from './engine-events';
import { passengerStock } from './world-fleet';
import { locomotiveShort, replenish } from './locomotive-classes';
import { trainLabel } from './train-numbers';
import { announceTrain, recordArrival, recordDeparture } from './timetable';
import {
  serviceLines,
  lineFor,
  serviceEngine,
  type LocomotiveAssignment,
} from './train-services';
import { locate } from './track';
import { exchangeBaggage } from './passenger-baggage';
import {
  applyNextFormation,
  PASSENGER_COACHES,
  passengerIds,
} from './passenger-formation';
import { offstageAt, portalById, travelOf } from './portals';
import { homeSignalOf } from './line-blocks';
import { missStop, passengerStop, retarget } from './passenger-stop';
import { serviceEntry, serviceExit } from './service-portals';
import { neighbourOf } from './neighbours';
import { approachSignal, dispatchTraffic, trafficWait } from './traffic';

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
  const locomotive = serviceEngine(s, lineFor(s, 'passenger'), assignment);
  addServiceFleet(s, locomotive, passengerStock(s));
  const portal = serviceEntry(
    s.network,
    'passenger',
    travelOf(startDirection(s, 'passenger')),
  );
  s.consists.push({
    id: lineFor(s, 'passenger').consistId,
    ...offstageAt(portal),
    movementMode: 'train',
    vehicleIds: [locomotive.id, ...passengerIds(s)],
    target: null,
    speed: 0,
    acceleration: 0,
    stopReason: 'destination',
    status: 'Bereit · ' + neighbourOf(s.network, portal.lineId).name,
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
    direction: startDirection(s, 'passenger'),
    phase: 'scheduled',
    consistId: lineFor(s, 'passenger').consistId,
    dwellRemaining: 0,
    cooldown: 0,
    waitReason: '',
  };
}
export function configurePassenger(
  s: GameState,
  enabled: boolean,
  interval: number,
  assignment: LocomotiveAssignment = lineFor(s, 'passenger').locomotive,
) {
  if (!Number.isInteger(interval) || interval < 60 || interval > 7200)
    throw Error('Ungültiger Personenzugtakt.');
  if (!s.passenger) createPassengerTrain(s, enabled, interval, assignment);
  else {
    s.passenger.enabled = enabled;
    s.passenger.interval = interval;
    s.passenger.nextDue = s.time + interval;
  }
  if (
    routeFor(s, 'passenger').variable &&
    !s.consists.find((c) => c.id === s.passenger!.consistId)?.train
  )
    s.passenger!.nextDue = s.time + specialGap(s, s.passenger!, 'passenger');
  configureCounterPassenger(s);
  emit(
    s,
    enabled
      ? `${locomotiveShort(s.vehicles[s.passenger!.locomotiveId])} mit ${passengerIds(s, s.passenger!).length - 1} Reisezugwagen und Gepäckwagen: Takt ${interval / 60} Betriebsminuten.`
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
function destinationOf(s: GameState, p: Passenger) {
  return neighbourOf(
    s.network,
    serviceExit(s.network, 'passenger', travelOf(p.direction)).lineId,
  ).name;
}
function announcePassenger(s: GameState, p: Passenger, c: Consist) {
  if (c.train) return;
  const direction = travelOf(p.direction);
  if (p.consistId !== s.counterPassenger?.consistId) {
    announceDispatch(s, c, 'passenger', direction, p.nextDue, () =>
      destinationOf(s, p),
    );
    return;
  }
  const entry = announceTrain(s, 'passenger', c, direction, p.nextDue);
  entry.number = counterTrainNumber(p.nextDue, s);
  c.train!.number = entry.number;
}
function startPassengerVisit(s: GameState, p: Passenger, c: Consist) {
  const announce = () => {
    if (c.train) return;
    if (c.vehicleIds.length) applyNextFormation(s, p);
    announcePassenger(s, p, c);
  };
  enterService(s, c, p, 'passenger', {
    early: () => {
      if (p === s.passenger && announcementDue(s, 'passenger', p.nextDue))
        announce();
    },
    announce,
    label: () => who(s, p),
    begin: (side) => beginPassengerVisit(s, p, c, side),
  });
}
function beginPassengerVisit(
  s: GameState,
  p: Passenger,
  c: Consist,
  side: string,
) {
  if (!s.linked?.plans?.[c.id]) preparePassengerVehicles(s, p, c);
  p.visit++;
  p.nextDue =
    p.consistId === s.counterPassenger?.consistId
      ? nextCrossingDue(s.time, s)
      : nextDispatch(s, 'passenger', p);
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
  p.dwellRemaining = beginStop(s, c, 'passenger');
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
  completeVisit(s, p);
  delete p.stop;
  openDoors(c);
  setPhase(s, p, 'scheduled');
  c.status = 'Außerhalb · nächste Personenzugfahrt';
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
}
function departure(s: GameState, p: Passenger, c: Consist) {
  if (p.phase !== 'departing' || c.target === null || c.doorHold !== undefined)
    return;
  holdForDoors(s, c);
  recordDeparture(s, 'passenger', c);
}
export function tickPassenger(s: GameState, dt: number) {
  for (const p of [s.passenger, s.counterPassenger])
    if (p) tickPassengerRun(s, p, dt);
}
export function tickPassengerRun(s: GameState, p: Passenger, dt: number) {
  moveRun(s, p, dt, (c) => passengerMovement(s, p, c));
}

export function passengerMovement(
  s: GameState,
  p: Passenger,
  c: Consist,
): Movement {
  let stop: PassengerStop;
  return {
    enter: () => startPassengerVisit(s, p, c),
    signal: () => setPhase(s, p, 'arriving'),
    arrival: (front) => {
      stop = passengerStop(s, p);
      arriveAtPlatform(s, p, c, front, stop);
    },
    proceed: (front) => advancePassenger(s, p, c, front, stop),
    board: () => {
      setPhase(s, p, 'departing');
      c.status = 'Abfahrbereit';
    },
    exit: () => passengerExit(s, p, c),
    after: () => departure(s, p, c),
  };
}

function passengerExit(s: GameState, p: Passenger, c: Consist) {
  return {
    portal: serviceExit(s.network, 'passenger', travelOf(p.direction)).id,
    drive: (goal: { edgeId: string; distance: number }) => {
      if (
        s.interlockingMode === 'automatic' &&
        s.linked?.reliefs?.length &&
        s.consists.some((other) => other !== c && imminentMeeting(s, c, other))
      )
        return trafficWait(
          s,
          p,
          who(s, p),
          'Wartet auf Zugkreuzung am Bahnsteig.',
        );
      dispatchTraffic(s, c, p, who(s, p), goal.edgeId, goal.distance, 'train');
    },
    blocked: () =>
      trafficWait(
        s,
        p,
        who(s, p),
        'Personenzug muss die Streckengrenze vollständig räumen.',
      ),
    complete: () => finishPassengerVisit(s, p, c),
  };
}
