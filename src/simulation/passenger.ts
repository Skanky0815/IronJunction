import { SIGNAL_STOP_DISTANCE } from './stop-distance';
import type { Consist, GameState } from '../shared/types';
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
import { admitted, precedenceReason } from './dispatching';
import {
  serviceLines,
  serviceLocomotive,
  type LocomotiveAssignment,
} from './train-services';
import { locate } from './track';
import { exchangeBaggage, PASSENGER_BAGGAGE } from './passenger-baggage';
import { atExit, exitGoal, offstageAt, portalById, travelOf } from './portals';
import { homeSignalOf } from './line-blocks';
import { platformStop } from './station-stops';
import { serviceEntry, serviceExit } from './service-portals';
import { neighbourOf } from './neighbours';
import {
  approachSignal,
  archiveTraffic,
  dispatchTraffic,
  enterTraffic,
  entryWaitReason,
  releaseTraffic,
  trafficWait,
  TRAFFIC_TURNAROUND,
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
export const PASSENGER_COACHES = [
  'personenwagen-1',
  'personenwagen-2',
  'personenwagen-4',
  'personenwagen-3',
];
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
  emit(
    s,
    enabled
      ? `${locomotiveShort(s.vehicles[s.passenger!.locomotiveId])} mit drei Personenwagen: Takt ${interval / 60} Betriebsminuten.`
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
  announceTrain(s, 'passenger', c, direction, p.nextDue);
  emit(s, `${who(s, p)} nach ${destinationOf(s, p)} angeboten.`);
}
function startPassengerVisit(s: GameState, p: Passenger, c: Consist) {
  if (!p.enabled || s.time < p.nextDue || s.time < p.availableAt) return;
  announcePassenger(s, p, c);
  const side = serviceEntry(s.network, 'passenger', travelOf(p.direction)).id;
  const reason = precedenceReason(s, 'passenger');
  if (reason || !enterTraffic(s, c, side)) {
    trafficWait(s, p, who(s, p), reason ?? entryWaitReason(s, side, c));
    return;
  }
  admitted(s, 'passenger');
  beginPassengerVisit(s, p, c, side);
}
function beginPassengerVisit(
  s: GameState,
  p: Passenger,
  c: Consist,
  side: string,
) {
  c.vehicleIds = [p.locomotiveId, PASSENGER_BAGGAGE, ...PASSENGER_COACHES];
  replenish(s.vehicles[p.locomotiveId]);
  for (const id of c.vehicleIds)
    s.vehicles[id].destination = destinationOf(s, p);
  p.visit++;
  p.nextDue = nextSlot(p.nextDue, p.interval, s.time);
  setPhase(s, p, 'atSignal');
  enterPlatform(s, p, c, platformStopFor(s, p));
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
function platformStopFor(s: GameState, p: Passenger) {
  return platformStop(s.network, p.direction === 'westbound' ? -1 : 1).distance;
}
function arriveAtPlatform(
  s: GameState,
  p: Passenger,
  c: Consist,
  front: Front,
  platformStop: number,
) {
  if (
    p.phase !== 'arriving' ||
    front.edgeId !== 'g1' ||
    Math.abs(front.distance - platformStop) >= 0.1
  )
    return;
  p.stops++;
  recordArrival(s, 'passenger', c);
  p.dwellRemaining = PASSENGER_DWELL;
  setPhase(s, p, 'boarding');
  c.status = 'Fahrgastwechsel und Gepäckwechsel';
  emit(s, `${who(s, p)}: ${exchangeBaggage(s, p)}`);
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
}
function enterPlatform(
  s: GameState,
  p: Passenger,
  c: Consist,
  platformStop: number,
) {
  dispatchTraffic(s, c, p, who(s, p), 'g1', platformStop, 'train');
  if (
    c.target !== null &&
    s.reservations.find((r) => r.consistId === c.id)?.phase === 'active'
  )
    setPhase(s, p, 'arriving');
}
function finishPassengerVisit(s: GameState, p: Passenger, c: Consist) {
  p.completedVisits++;
  p.availableAt = s.time + TRAFFIC_TURNAROUND;
  p.direction = p.direction === 'westbound' ? 'eastbound' : 'westbound';
  delete c.train;
  setPhase(s, p, 'scheduled');
  c.status = 'Außerhalb · nächste Personenzugfahrt';
}
function departPassenger(s: GameState, p: Passenger, c: Consist, front: Front) {
  const portal = serviceExit(s.network, 'passenger', travelOf(p.direction));
  const goal = exitGoal(s.network, portal);
  if (!atExit(s.network, portal, front)) {
    dispatchTraffic(s, c, p, who(s, p), goal.edgeId, goal.distance, 'train');
    if (c.target !== null) recordDeparture(s, 'passenger', c);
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
  platformStop: number,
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
  const p = s.passenger;
  if (!p) return;
  const c = s.consists.find((c) => c.id === p.consistId)!;
  if (!passengerCooledDown(p, dt)) return;
  if (p.phase === 'scheduled') return startPassengerVisit(s, p, c);
  const r = s.reservations.find((r) => r.consistId === c.id);
  if (p.phase === 'atSignal' && r?.phase === 'active')
    setPhase(s, p, 'arriving');
  if (c.target !== null) return;
  const front = locate(s.network, c.path, c.head);
  const platformStop = platformStopFor(s, p);
  arriveAtPlatform(s, p, c, front, platformStop);
  if (!releaseTraffic(s, c)) return;
  advancePassenger(s, p, c, front, platformStop);
}
