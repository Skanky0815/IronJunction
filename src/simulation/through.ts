import { bookThrough } from './demand-traffic';
import { returningTrain } from './line-commitment';
import { neighbourOf } from './neighbours';
import { startDirection } from './level-services';
import {
  completeVisit,
  moveRun,
  type Movement,
  enterService,
} from './run-cycle';
import type {
  Consist,
  GameState,
  ThroughPhase,
  ThroughServiceId,
  ThroughTraffic,
} from '../shared/types';
import { emit } from './engine-events';
import { bringExpressGoods, keepExpressGoods } from './express-goods';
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
  at,
  setPhase,
  throughNames,
  who,
  type Front,
  type Run,
} from './through-run';
export { throughLabels, throughNames, THROUGH_CONSISTS } from './through-run';
import { locomotiveShort, replenish } from './locomotive-classes';
import { trainLabel } from './train-numbers';
import { recordArrival, recordDeparture } from './timetable';
import { advanceReason } from './dispatcher';
import { lineFor, type LocomotiveAssignment } from './train-services';
import { consistLength } from './track';
import { approachSignal, dispatchTraffic, trafficWait } from './traffic';
import { assembleThrough } from './service-stock';
import { arrivingFormation } from './through-formation';
import { offstageAt, travelOf } from './portals';
import { serviceEntry } from './service-portals';
import {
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
import { routeFor } from './district-plan';
import {
  announcementDue,
  specialGap,
  nextDispatch,
  variableDispatch,
} from './special-trains';
import { approachHome } from './through-approach';
import { announce } from './through-announce';
import { reportSignalHalt, targetName } from './signal-report';

function createThroughTrain(
  s: GameState,
  service: ThroughServiceId,
  assignment: LocomotiveAssignment,
) {
  const vehicleIds = assembleThrough(s, service, assignment);
  const length = vehicleIds.reduce((sum, id) => sum + s.vehicles[id].length, 0);
  const portal = serviceEntry(
    s.network,
    service,
    travelOf(startDirection(s, service)),
  );
  s.consists.push({
    id: lineFor(s, service).consistId,
    ...offstageAt(portal, length),
    movementMode: 'train',
    vehicleIds,
    target: null,
    speed: 0,
    acceleration: 0,
    stopReason: 'destination',
    status: 'Bereit · ' + neighbourOf(s.network, portal.lineId).name,
  });
  return vehicleIds[0];
}

function firstDue(s: GameState, service: ThroughServiceId, t: ThroughTraffic) {
  const plan = routeFor(s, service);
  if (!plan.variable) return s.time + (plan.startDelay ?? 0);
  const due = s.time + specialGap(s, t, service);
  return variableDispatch(s, service, travelOf(t.direction), due);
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
    direction: startDirection(s, service),
    phase: 'scheduled',
    siding: null,
    awaitVisit: 0,
    awaitService: null,
    consistId: lineFor(s, service).consistId,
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
  assignment: LocomotiveAssignment = lineFor(s, service).locomotive,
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
  if (!routeFor(s, service).variable && t.visit > 0)
    t.nextDue = s.time + interval;
  emit(s, scheduleMessage(s, service, t));
}

function scheduleMessage(
  s: GameState,
  service: ThroughServiceId,
  t: ThroughTraffic,
) {
  const name = `${throughNames[service]} mit ${locomotiveShort(s.vehicles[t.locomotiveId])}`;
  if (!t.enabled) return `${name}: weitere Fahrten ausgesetzt.`;
  const { variable, demand } = routeFor(s, service);
  if (demand) return name + ' fährt auf Anforderung.';
  if (variable)
    return `${name}: Sonderzüge im Mittel alle ${t.interval / 60} Betriebsminuten, Ankündigung ${variable.lead / 60} min vorher.`;
  return `${name}: Takt ${t.interval / 60} Betriebsminuten.`;
}

function beginVisit(run: Run, c: Consist) {
  const { s, service, t } = run;
  if (!s.linked?.plans?.[c.id]) prepareVisit(run, c);
  t.visit++;
  t.nextDue = nextDispatch(s, service, t);
  setPhase(run, 'approaching');
}
function prepareVisit(run: Run, c: Consist) {
  const { s, service, t } = run;
  const before = consistLength(s, c);
  const formation = arrivingFormation(run);
  c.vehicleIds = [
    t.locomotiveId,
    ...formation.order,
    ...keepExpressGoods(s, c),
    ...bringExpressGoods(s, t),
  ];
  c.head += consistLength(s, c) - before;
  t.brakemen = formation.brakemen;
  replenish(s.vehicles[t.locomotiveId]);
  for (const id of c.vehicleIds)
    if (id !== s.expressGoods?.vehicleId)
      s.vehicles[id].destination = throughDestination(s, service, t);
}

function startVisit(run: Run, c: Consist) {
  const { s, service, t } = run;
  if (!bookThrough(s, c, t, service)) return;
  enterService(s, c, t, service, {
    early: () => {
      if (announcementDue(s, service, t.nextDue)) announce(run, c);
    },
    announce: () => announce(run, c),
    label: () => who(run),
    prepare: () => chooseThroughSiding(s, service, t, c),
    begin: () => beginVisit(run, c),
  });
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
  if (haltsAtPlatform(run.s.network, run.service)) return 'arriving';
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
  completeVisit(s, t);
  t.siding = null;
  t.awaitVisit = 0;
  t.awaitService = null;
  expressGoodsArchived(s, c);
  setPhase(run, 'scheduled');
  c.status = 'Außerhalb · nächste Fahrt';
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
  const returning = returningTrain(s, c, t.siding);
  if (returning)
    return trafficWait(
      s,
      t,
      who(run),
      'Wartet auf Rückfahrt von ' + returning + '.',
    );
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
  if (stationEdge(run, front.edgeId) && !haltsAtPlatform(s.network, service))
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
  moveRun(s, t, dt, (c) => throughMovement({ s, service, t }, c));
}

export function throughMovement(run: Run, c: Consist): Movement {
  const { s, t, service } = run;
  return {
    before: () => closeDoors(run, c),
    board: () => boardingDone(run, c),
    exit: () => ({
      portal: exitSide(s.network, service, t.direction),
      drive: () => drive(run, c),
      complete: () => finishVisit(run, c),
      blocked: () =>
        trafficWait(
          s,
          t,
          who(run),
          'Zug muss die Streckengrenze vollständig räumen.',
        ),
    }),
    enter: () => startVisit(run, c),
    observe: (front) => recordPassage(run, c, front),
    signal: () => setPhase(run, runPhase(run)),
    proceed: (front) => advance(run, c, front),
  };
}
