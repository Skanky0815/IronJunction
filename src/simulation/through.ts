import type {
  Consist,
  GameState,
  ThroughPhase,
  ThroughServiceId,
  ThroughTraffic,
} from '../shared/types';
import { SIGNAL_STOP_DISTANCE } from './stop-distance';
import { emit } from './engine-events';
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
import {
  entrySide,
  exitGoal,
  exitSide,
  homeSignalId,
  sidingStop,
} from './through-routes';
import { itinerary, moveConflict } from './station-conflicts';
import { decideSiding, overtakeAwaited } from './overtaking';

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
};
export const THROUGH_FIRST_RUN: Record<ThroughServiceId, number> = {
  express: 300,
  goods: 0,
};
export const THROUGH_CONSISTS: Record<ThroughServiceId, string> = {
  express: 'schnellzug',
  goods: 'durchgangsgueterzug',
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
  s.consists.push({
    id: THROUGH_CONSISTS[service],
    offstage: 'east',
    movementMode: 'train',
    vehicleIds: [loco.id, ...throughWagonIds(service)],
    path: [{ edgeId: 'approachEast', direction: -1 }],
    head: 130,
    target: null,
    speed: 0,
    acceleration: 0,
    stopReason: 'destination',
    status: 'Bereit · Lindenau',
  });
  return loco.id;
}

function initialThrough(
  s: GameState,
  service: ThroughServiceId,
  locomotiveId: string,
): ThroughTraffic {
  return {
    enabled: true,
    interval: 1800,
    nextDue: s.time + THROUGH_FIRST_RUN[service],
    availableAt: s.time,
    visit: 0,
    completedVisits: 0,
    overtakes: 0,
    direction: 'westbound',
    phase: 'scheduled',
    siding: null,
    awaitVisit: 0,
    consistId: THROUGH_CONSISTS[service],
    locomotiveId,
    cooldown: 0,
    waitReason: '',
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
  } else t.nextDue = s.time + interval;
  t.enabled = enabled;
  t.interval = interval;
  const name = `${throughNames[service]} mit ${locomotiveShort(s.vehicles[t.locomotiveId])}`;
  emit(
    s,
    enabled
      ? `${name}: Takt ${interval / 60} Betriebsminuten.`
      : `${name}: weitere Fahrten ausgesetzt.`,
  );
}

function announce(run: Run, c: Consist) {
  if (c.train) return;
  const direction = exitSide(run.t.direction);
  announceTrain(run.s, run.service, c, direction, run.t.nextDue);
  emit(
    run.s,
    `${who(run)} nach ${direction === 'west' ? 'Westhafen' : 'Lindenau'} angeboten.`,
  );
}

function beginVisit(run: Run, c: Consist) {
  const { s, service, t } = run;
  admitted(s, service);
  c.vehicleIds = [t.locomotiveId, ...throughWagonIds(service)];
  replenish(s.vehicles[t.locomotiveId]);
  for (const id of c.vehicleIds)
    s.vehicles[id].destination =
      t.direction === 'westbound' ? 'Westhafen' : 'Lindenau';
  t.visit++;
  t.nextDue = nextSlot(t.nextDue, t.interval, s.time);
  setPhase(run, 'approaching');
}

function startVisit(run: Run, c: Consist) {
  const { s, service, t } = run;
  if (!t.enabled || s.time < t.nextDue || s.time < t.availableAt) return;
  announce(run, c);
  decideSiding(s, service, t, c);
  const side = entrySide(t.direction);
  const reason = precedenceReason(s, service);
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
  return exitGoal(s, t.direction);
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

function homeStop(s: GameState, t: ThroughTraffic) {
  const signal = s.network.signals.find(
    (sig) => sig.id === homeSignalId(t.direction),
  )!;
  return {
    edgeId: signal.position.edgeId,
    distance:
      signal.position.distance -
      signal.position.direction * SIGNAL_STOP_DISTANCE,
  };
}

function approach(run: Run, c: Consist, front: Front) {
  const { s, service, t } = run;
  decideSiding(s, service, t, c);
  if (!moveConflict(s, c, mergedEntry(s, c))) return startRun(run, c);
  if (at(front, homeStop(s, t))) return setPhase(run, 'atSignal');
  approachSignal(s, c, t, who(run), homeSignalId(t.direction));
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
  delete c.train;
  setPhase(run, 'scheduled');
  c.status = 'Außerhalb · nächste Fahrt';
}

function leaveStation(run: Run, c: Consist, front: Front) {
  const { s, t } = run;
  if (!at(front, exitGoal(s, t.direction))) return drive(run, c);
  if (archiveTraffic(s, c, exitSide(t.direction))) return finishVisit(run, c);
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
    const express = s.consists.find((x) => x.id === s.express?.consistId);
    const name = trainLabel(express?.train) || throughNames.express;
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
  const exit = exitGoal(s, t.direction).edgeId;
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
