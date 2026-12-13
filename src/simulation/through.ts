import { warnOnEntry } from './route-advice';
import type {
  Consist,
  GameState,
  ThroughPhase,
  ThroughServiceId,
  ThroughTraffic,
} from '../shared/types';
import { emit } from './engine-events';
import {
  bringExpressGoods,
  EXPRESS_GOODS_WAGON,
  keepExpressGoods,
} from './express-goods';
import { expressGoodsArchived } from './express-goods-halt';
import {
  platformUnavailable,
  atHalt,
  boardingDone,
  closeDoors,
  heading,
  stopAtPlatform,
} from './through-halt';
import {
  consistOf,
  FIRST_RUN,
  at,
  cooledDown,
  setPhase,
  THROUGH_CONSISTS,
  throughNames,
  who,
  type Front,
  type Run,
} from './through-run';
export { throughLabels, throughNames, THROUGH_CONSISTS } from './through-run';
import { locomotiveShort, replenish } from './locomotive-classes';
import { trainLabel } from './train-numbers';
import { nextSlot, recordArrival, recordDeparture } from './timetable';
import { admitted } from './dispatching';
import { advanceReason, entryPrecedence } from './dispatcher';
import {
  serviceLines,
  serviceLocomotive,
  type LocomotiveAssignment,
} from './train-services';
import { consistLength, locate } from './track';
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
import { throughFleet, throughWagonIds } from './through-fleet';
import { formThroughTrain } from './through-formation';
import { offstageAt } from './portals';
import { serviceEntry } from './service-portals';
import {
  entrySide,
  exitGoal,
  exitSide,
  homeSignalId,
  haltsAtPlatform,
  sidingStop,
  throughDestination,
  throughHomeStop,
} from './through-routes';
import { itinerary } from './station-conflicts';
import { overtakeAwaited, overtaker } from './overtaking';
import { chooseThroughSiding, mergedEntry } from './through-refuge';
import { SPECIAL_LEAD, specialAnnounceAt, specialGap } from './special-trains';
import { inServiceHours } from './service-day';
import { approachHome } from './through-approach';
import { announce } from './through-announce';
import { reportSignalHalt, targetName } from './signal-report';
import { lineArrival, lineWait } from './line-arrival';
import { lineTrainOf } from './virtual-line';

function createThroughTrain(
  s: GameState,
  service: ThroughServiceId,
  assignment: LocomotiveAssignment,
) {
  const loco = serviceLocomotive(s.vehicles, serviceLines[service], assignment);
  Object.assign(s.vehicles, throughFleet(service), { [loco.id]: loco });
  const vehicleIds = [loco.id, ...throughWagonIds(service)];
  const length = vehicleIds.reduce((sum, id) => sum + s.vehicles[id].length, 0);
  s.consists.push({
    id: THROUGH_CONSISTS[service],
    ...offstageAt(serviceEntry(s.network, service, 'west'), length),
    movementMode: 'train',
    vehicleIds,
    target: null,
    speed: 0,
    acceleration: 0,
    stopReason: 'destination',
    status: 'Bereit · Lindenau',
  });
  return loco.id;
}

function firstDue(s: GameState, service: ThroughServiceId, t: ThroughTraffic) {
  return service === 'special'
    ? s.time + specialGap(s, t)
    : s.time + FIRST_RUN[service];
}

function initialThrough(
  s: GameState,
  service: ThroughServiceId,
  locomotiveId: string,
): ThroughTraffic {
  return {
    enabled: true,
    interval: 1800,
    nextDue: s.time,
    availableAt: s.time,
    visit: 0,
    completedVisits: 0,
    overtakes: 0,
    direction: 'westbound',
    phase: 'scheduled',
    siding: null,
    awaitVisit: 0,
    awaitService: null,
    consistId: THROUGH_CONSISTS[service],
    locomotiveId,
    cooldown: 0,
    waitReason: '',
    brakemen: [],
    departAt: 0,
  };
}

export function configureThrough(
  s: GameState,
  service: ThroughServiceId,
  enabled: boolean,
  interval: number,
  assignment: LocomotiveAssignment = serviceLines[service].locomotive,
) {
  if (!Number.isInteger(interval) || interval < 600 || interval > 43200)
    throw Error(`Ungültiger Takt für ${throughNames[service]}e.`);
  let t = s[service];
  if (!t) {
    t = initialThrough(s, service, createThroughTrain(s, service, assignment));
    s[service] = t;
  }
  t.enabled = enabled;
  t.interval = interval;
  if (!consistOf(s, t).train) t.nextDue = firstDue(s, service, t);
  if (service !== 'special' && t.visit > 0) t.nextDue = s.time + interval;
  emit(s, scheduleMessage(s, service, t));
}

function scheduleMessage(
  s: GameState,
  service: ThroughServiceId,
  t: ThroughTraffic,
) {
  const name = `${throughNames[service]} mit ${locomotiveShort(s.vehicles[t.locomotiveId])}`;
  if (!t.enabled) return `${name}: weitere Fahrten ausgesetzt.`;
  if (service === 'special')
    return `${name}: Sonderzüge im Mittel alle ${t.interval / 60} Betriebsminuten, Ankündigung ${SPECIAL_LEAD / 60} min vorher.`;
  return `${name}: Takt ${t.interval / 60} Betriebsminuten.`;
}

function beginVisit(run: Run, c: Consist) {
  const { s, service, t } = run;
  admitted(s, service);
  const before = consistLength(s, c);
  const formation = formThroughTrain(s, service, t);
  c.vehicleIds = [
    t.locomotiveId,
    ...formation.order,
    ...keepExpressGoods(s, c),
    ...(service === 'express' ? bringExpressGoods(s, t) : []),
  ];
  c.head += consistLength(s, c) - before;
  t.brakemen = formation.brakemen;
  replenish(s.vehicles[t.locomotiveId]);
  for (const id of c.vehicleIds)
    if (id !== EXPRESS_GOODS_WAGON)
      s.vehicles[id].destination = throughDestination(s, service, t);
  t.visit++;
  t.nextDue =
    service === 'special'
      ? s.time + specialGap(s, t)
      : nextSlot(t.nextDue, t.interval, s.time);
  setPhase(run, 'approaching');
}

function visitDue(run: Run, c: Consist) {
  const { s, service, t } = run;
  const train = lineTrainOf(s, c.id);
  if (train) return train.direction === 'inbound';
  if (!inServiceHours(s.time)) return false;
  if (service === 'special' && t.enabled && s.time >= specialAnnounceAt(t))
    announce(run, c);
  return t.enabled && s.time >= t.nextDue && s.time >= t.availableAt;
}

function startVisit(run: Run, c: Consist) {
  const { s, service, t } = run;
  if (!visitDue(run, c)) return;
  announce(run, c);
  const side = entrySide(s.network, service, t.direction);
  const arrival = lineArrival(s, c, side, Math.max(t.nextDue, t.availableAt));
  if (!arrival.arrived) return lineWait(s, t, who(run), arrival);
  chooseThroughSiding(s, service, t, c);
  const reason = entryPrecedence(s, service, side);
  if (reason || !enterTraffic(s, c, side)) {
    trafficWait(s, t, who(run), reason ?? entryWaitReason(s, side, c));
    return;
  }
  beginVisit(run, c);
  warnOnEntry(s, c);
  launchArrival(s, c, side, arrival);
}

function goal(run: Run) {
  const { s, t } = run;
  const halt = heading(run);
  if (halt) return halt;
  if (t.phase === 'entering' || (t.phase !== 'leaving' && t.siding))
    return {
      edgeId: t.siding!,
      distance: sidingStop(s, t.siding!, t.direction),
    };
  return exitGoal(s, run.service, t.direction);
}

function drive(run: Run, c: Consist) {
  if (platformUnavailable(run, c)) {
    approachHome(run, c);
    return;
  }
  const target = goal(run);
  dispatchTraffic(
    run.s,
    c,
    run.t,
    who(run),
    target.edgeId,
    target.distance,
    'train',
  );
  closeDoors(run, c);
  approachHome(run, c);
}

function runPhase(run: Run): ThroughPhase {
  if (haltsAtPlatform(run.service)) return 'arriving';
  return run.t.siding ? 'entering' : 'passing';
}

function startRun(run: Run, c: Consist) {
  setPhase(run, runPhase(run));
  drive(run, c);
}

function approach(run: Run, c: Consist, front: Front) {
  const { s, service, t } = run;
  chooseThroughSiding(s, service, t, c);
  if (!advanceReason(s, c, mergedEntry(itinerary(s, c)!)))
    return startRun(run, c);
  if (at(front, throughHomeStop(s, service, t))) {
    setPhase(run, 'atSignal');
    const home = homeSignalId(s.network, service, t.direction);
    return reportSignalHalt(s, c, home, targetName(s, goal(run)));
  }
  approachSignal(
    s,
    c,
    t,
    who(run),
    homeSignalId(s.network, service, t.direction),
  );
}

function waitAtHome(run: Run, c: Consist) {
  const { s, service, t } = run;
  chooseThroughSiding(s, service, t, c);
  drive(run, c);
  const r = s.reservations.find((r) => r.consistId === c.id);
  if (c.target !== null && r?.phase === 'active') setPhase(run, runPhase(run));
}

function finishVisit(run: Run, c: Consist) {
  const { s, t } = run;
  t.completedVisits++;
  t.availableAt = s.time;
  t.direction = t.direction === 'westbound' ? 'eastbound' : 'westbound';
  t.siding = null;
  t.awaitVisit = 0;
  t.awaitService = null;
  expressGoodsArchived(s, c);
  setPhase(run, 'scheduled');
  c.status = 'Außerhalb · nächste Fahrt';
}

function leaveStation(run: Run, c: Consist, front: Front) {
  const { s, t } = run;
  if (!at(front, exitGoal(s, run.service, t.direction))) return drive(run, c);
  if (archiveTraffic(s, c, exitSide(s.network, run.service, t.direction)))
    return finishVisit(run, c);
  trafficWait(
    s,
    t,
    who(run),
    'Zug muss die Streckengrenze vollständig räumen.',
  );
}

function enterSiding(run: Run, c: Consist, front: Front) {
  if (!at(front, goal(run))) return drive(run, c);
  if (run.t.awaitService) run.t.overtakes++;
  setPhase(run, 'overtaking');
  c.status = run.t.awaitService
    ? 'Wartet auf Überholung'
    : 'Wartet auf Ausfahrt';
}

function awaitOvertake(run: Run, c: Consist) {
  const { s, t } = run;
  if (overtakeAwaited(s, t)) {
    const name =
      trainLabel(overtaker(s, t)?.train) || throughNames[t.awaitService!];
    trafficWait(s, t, who(run), `Wartet auf Überholung durch ${name}.`);
    return;
  }
  t.awaitService = null;
  t.awaitVisit = 0;
  setPhase(run, 'leaving');
  drive(run, c);
}

function advance(run: Run, c: Consist, front: Front) {
  const phase = run.t.phase;
  if (phase === 'approaching') approach(run, c, front);
  else if (phase === 'atSignal') waitAtHome(run, c);
  else if (phase === 'entering') enterSiding(run, c, front);
  else if (phase === 'overtaking') awaitOvertake(run, c);
  else if (phase === 'arriving') arrive(run, c, front);
  else if (phase === 'boarding') {
    if (boardingDone(run, c)) drive(run, c);
  } else leaveStation(run, c, front);
}

function arrive(run: Run, c: Consist, front: Front) {
  if (atHalt(front, run)) stopAtPlatform(run, c);
  else drive(run, c);
}

function stationEdge(run: Run, edgeId: string) {
  return run.s.network.stations?.some((station) =>
    station.trackIds.includes(edgeId),
  );
}

function recordPassage(run: Run, c: Consist, front: Front) {
  const { s, service, t } = run;
  if (stationEdge(run, front.edgeId) && !haltsAtPlatform(service))
    recordArrival(s, service, c);
  const exit = exitGoal(s, service, t.direction).edgeId;
  if (
    front.edgeId === exit &&
    ['passing', 'leaving', 'departing'].includes(t.phase)
  )
    recordDeparture(s, service, c);
}

export function tickThrough(
  s: GameState,
  service: ThroughServiceId,
  dt: number,
) {
  const t = s[service];
  if (!t) return;
  const run = { s, service, t };
  if (t.phase === 'departing') closeDoors(run, consistOf(s, t));
  if (!cooledDown(t, dt)) return;
  const c = consistOf(s, t);
  if (t.phase === 'scheduled') return startVisit(run, c);
  const front = locate(s.network, c.path, c.head);
  recordPassage(run, c, front);
  const r = s.reservations.find((r) => r.consistId === c.id);
  if (t.phase === 'atSignal' && c.target !== null && r?.phase === 'active')
    setPhase(run, runPhase(run));
  if (c.target !== null) {
    t.waitReason = '';
    return;
  }
  if (!releaseTraffic(s, c)) return;
  advance(run, c, front);
}
