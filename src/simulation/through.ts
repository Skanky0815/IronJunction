import type {
  Consist,
  GameState,
  ThroughPhase,
  ThroughServiceId,
  ThroughTraffic,
} from '../shared/types';
import { emit } from './engine-events';
import { announceByRadio } from './radio';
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
import { consistLength, locate } from './track';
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
import { throughFleet, throughWagonIds } from './through-fleet';
import { formThroughTrain } from './through-formation';
import { offstageAt, travelOf } from './portals';
import { serviceEntry } from './service-portals';
import {
  entrySide,
  exitGoal,
  exitSide,
  homeSignalId,
  sidingStop,
  throughDestination,
  throughHomeStop,
} from './through-routes';
import { itinerary, moveConflict } from './station-conflicts';
import { decideSiding, overtakeAwaited, overtaker } from './overtaking';
import { SPECIAL_LEAD, specialAnnounceAt, specialGap } from './special-trains';
import { inServiceHours } from './service-day';

export const throughLabels: Record<ThroughPhase, string> = {
  scheduled: 'Wartet auf die nächste Fahrt',
  approaching: 'Fährt auf das Einfahrsignal zu',
  atSignal: 'Wartet vor dem Einfahrsignal',
  passing: 'Durchfahrt ohne Halt',
  entering: 'Fährt ins Überholgleis',
  overtaking: 'Wartet im Überholgleis auf Überholung',
  leaving: 'Fährt aus dem Überholgleis aus',
};
export const throughNames: Record<ThroughServiceId, string> = {
  express: 'Schnellzug',
  goods: 'Durchgangsgüterzug',
  special: 'Militärsonderzug',
};
const FIRST_RUN = { express: 300, goods: 0 };
export const THROUGH_CONSISTS: Record<ThroughServiceId, string> = {
  express: 'schnellzug',
  goods: 'durchgangsgueterzug',
  special: 'sonderzug',
};
type Front = ReturnType<typeof locate>;
type Run = { s: GameState; service: ThroughServiceId; t: ThroughTraffic };

function consistOf(s: GameState, t: ThroughTraffic) {
  return s.consists.find((c) => c.id === t.consistId)!;
}

function who({ s, service, t }: Run) {
  return trainLabel(consistOf(s, t).train) || throughNames[service];
}

function setPhase(run: Run, phase: ThroughPhase) {
  run.t.phase = phase;
  run.t.waitReason = '';
  if (phase !== 'scheduled')
    emit(run.s, `${who(run)}: ${throughLabels[phase]}`);
}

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
  };
}

export function configureThrough(
  s: GameState,
  service: ThroughServiceId,
  enabled: boolean,
  interval: number,
  assignment: LocomotiveAssignment = serviceLines[service].locomotive,
) {
  if (!Number.isInteger(interval) || interval < 600 || interval > 7200)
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

function announce(run: Run, c: Consist) {
  if (c.train) return;
  const { s, service, t } = run;
  const direction = travelOf(t.direction);
  const entry = announceTrain(s, service, c, direction, t.nextDue);
  announceByRadio(
    s,
    c,
    { service, direction },
    { to: throughDestination(s, service, t), arrival: entry.plannedArrival },
  );
}

function beginVisit(run: Run, c: Consist) {
  const { s, service, t } = run;
  admitted(s, service);
  const before = consistLength(s, c);
  const formation = formThroughTrain(s, service, t);
  c.vehicleIds = [t.locomotiveId, ...formation.order];
  c.head += consistLength(s, c) - before;
  t.brakemen = formation.brakemen;
  replenish(s.vehicles[t.locomotiveId]);
  for (const id of c.vehicleIds)
    s.vehicles[id].destination = throughDestination(s, service, t);
  t.visit++;
  t.nextDue =
    service === 'special'
      ? s.time + specialGap(s, t)
      : nextSlot(t.nextDue, t.interval, s.time);
  setPhase(run, 'approaching');
}

function startVisit(run: Run, c: Consist) {
  const { s, service, t } = run;
  if (!inServiceHours(s.time)) return;
  if (service === 'special' && t.enabled && s.time >= specialAnnounceAt(t))
    announce(run, c);
  if (!t.enabled || s.time < t.nextDue || s.time < t.availableAt) return;
  announce(run, c);
  decideSiding(s, service, t, c);
  const side = entrySide(s.network, service, t.direction);
  const reason = precedenceReason(s, service, side);
  if (reason || !enterTraffic(s, c, side)) {
    trafficWait(s, t, who(run), reason ?? entryWaitReason(s, side, c));
    return;
  }
  beginVisit(run, c);
}

function goal(run: Run) {
  const { s, t } = run;
  if (t.phase === 'entering' || (t.phase !== 'leaving' && t.siding))
    return {
      edgeId: t.siding!,
      distance: sidingStop(s, t.siding!, t.direction),
    };
  return exitGoal(s, run.service, t.direction);
}

function at(front: Front, target: { edgeId: string; distance: number }) {
  return (
    front.edgeId === target.edgeId &&
    Math.abs(front.distance - target.distance) < 1
  );
}

function drive(run: Run, c: Consist) {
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
}

function mergedEntry(s: GameState, c: Consist) {
  const own = itinerary(s, c)!;
  const [first, second, ...rest] = own.moves;
  const merged = {
    passes: [...first.passes, ...second.passes],
    stand: second.stand,
  };
  return { ...own, moves: [merged, ...rest], index: 0 };
}

function runPhase(t: ThroughTraffic): ThroughPhase {
  return t.siding ? 'entering' : 'passing';
}

function startRun(run: Run, c: Consist) {
  setPhase(run, runPhase(run.t));
  drive(run, c);
}

function approach(run: Run, c: Consist, front: Front) {
  const { s, service, t } = run;
  decideSiding(s, service, t, c);
  if (!moveConflict(s, c, mergedEntry(s, c))) return startRun(run, c);
  if (at(front, throughHomeStop(s, service, t)))
    return setPhase(run, 'atSignal');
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
  decideSiding(s, service, t, c);
  drive(run, c);
  const r = s.reservations.find((r) => r.consistId === c.id);
  if (c.target !== null && r?.phase === 'active') setPhase(run, runPhase(t));
}

function finishVisit(run: Run, c: Consist) {
  const { s, t } = run;
  t.completedVisits++;
  t.availableAt = s.time + TRAFFIC_TURNAROUND;
  t.direction = t.direction === 'westbound' ? 'eastbound' : 'westbound';
  t.siding = null;
  t.awaitVisit = 0;
  t.awaitService = null;
  delete c.train;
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
  run.t.overtakes++;
  setPhase(run, 'overtaking');
  c.status = 'Wartet auf Überholung';
}

function awaitOvertake(run: Run, c: Consist) {
  const { s, t } = run;
  if (overtakeAwaited(s, t)) {
    const name =
      trainLabel(overtaker(s, t)?.train) || throughNames[t.awaitService!];
    trafficWait(s, t, who(run), `Wartet auf Überholung durch ${name}.`);
    return;
  }
  setPhase(run, 'leaving');
  drive(run, c);
}

function advance(run: Run, c: Consist, front: Front) {
  const phase = run.t.phase;
  if (phase === 'approaching') approach(run, c, front);
  else if (phase === 'atSignal') waitAtHome(run, c);
  else if (phase === 'entering') enterSiding(run, c, front);
  else if (phase === 'overtaking') awaitOvertake(run, c);
  else leaveStation(run, c, front);
}

function stationEdge(run: Run, edgeId: string) {
  return edgeId === 'g1' || edgeId === run.t.siding;
}

function recordPassage(run: Run, c: Consist, front: Front) {
  const { s, service, t } = run;
  if (stationEdge(run, front.edgeId)) recordArrival(s, service, c);
  const exit = exitGoal(s, service, t.direction).edgeId;
  if (front.edgeId === exit && ['passing', 'leaving'].includes(t.phase))
    recordDeparture(s, service, c);
}

function cooledDown(t: ThroughTraffic, dt: number) {
  t.cooldown = Math.max(0, t.cooldown - dt);
  if (t.cooldown > 1e-7) return false;
  t.cooldown = 2;
  return true;
}

export function tickThrough(
  s: GameState,
  service: ThroughServiceId,
  dt: number,
) {
  const t = s[service];
  if (!t || !cooledDown(t, dt)) return;
  const run = { s, service, t };
  const c = consistOf(s, t);
  if (t.phase === 'scheduled') return startVisit(run, c);
  const front = locate(s.network, c.path, c.head);
  recordPassage(run, c, front);
  const r = s.reservations.find((r) => r.consistId === c.id);
  if (t.phase === 'atSignal' && c.target !== null && r?.phase === 'active')
    setPhase(run, runPhase(t));
  if (c.target !== null) {
    t.waitReason = '';
    return;
  }
  if (!releaseTraffic(s, c)) return;
  advance(run, c, front);
}
