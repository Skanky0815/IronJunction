import { shuntingTrack } from '../shared/level-interlocking';
import { switchApproach } from './industry-stop';
import { transferHold } from './transfer-dispatch';
import { signalName } from '../shared/signal-labels';
import { UNREACHABLE } from './switch-radio';
import { SIGNAL_STOP_DISTANCE } from './stop-distance';
import type { Consist, GameState, RouteReservation } from '../shared/types';
import { applyCommand } from './engine';
import { driveJourney } from './journeys';
import { nextClosedSignal } from './signal-stops';
import { cargoBusy } from './cargo';
import { limitAhead, limitMessage } from './stop-markers';
import { preparePoints, routeOperator } from './interlocking';
import { automaticConsist } from './freight';
import { locate, routeTo } from './track';
import {
  cancelReservation,
  makeReservation,
  reservationConflict,
} from './signalling';
import { emit } from './engine-events';
import { needsReversal, reversedCopy } from './journey-reversal';
import { journeyPlan, type JourneyTarget } from './journey-plan';
import { reverseConsist } from './engine-coupling';
import { stopConsist } from './engine-consist-commands';
import { restorePoints } from './engine-rollback';
import {
  hasLocomotive,
  requireSteam,
  signalEnabled,
  signalWaitText,
  stopped,
  usesShuntingOnlyTrack,
  validTarget,
  type Goal,
} from './engine-guards';
import type { CommandContext, CommandOf } from './engine-command-types';

type SignalWait = NonNullable<Consist['signalWait']>;
type Journey = NonNullable<Consist['journey']>;
type SignalAuthority = RouteReservation['signals'][number];
export function locomotiveFor(
  s: GameState,
  consistId: string,
  automatic: boolean,
) {
  const c = s.consists.find((c) => c.id === consistId);
  if (!c || !hasLocomotive(s, c)) throw Error('Lokomotive auswählen.');
  requireSteam(s, c);
  if (!automatic && automaticConsist(s, c))
    throw Error('Dieser Zug wird vom Streckendienst geführt.');
  return c;
}
function guardOperator(s: GameState, c: Consist, automatic: boolean) {
  if (!automatic && automaticConsist(s, c) && !routeOperator(s, c))
    throw Error('Dieser Zug wird vom Streckendienst geführt.');
}
function checkJourneyPath(
  s: GameState,
  c: Consist,
  goal: Goal,
  points: true | 'all' = true,
): Goal {
  const front = locate(s.network, c.path, c.head);
  const path = routeTo(s.network, front, goal.edgeId, goal.distance, points);
  if (!path) throw Error(UNREACHABLE);
  if (c.movementMode === 'train' && usesShuntingOnlyTrack(s.network, path.legs))
    throw Error('Anschlüsse und Lokstation nur als Rangierfahrt befahren.');
  const legs = [...c.path.slice(0, front.index), ...path.legs];
  const end = c.head + path.distance;
  const limit = limitAhead(s, legs, c.head, end, c.movementMode, c.id);
  if (!limit) return { edgeId: goal.edgeId, distance: goal.distance };
  if (limit.at <= c.head + 0.05) throw Error(limitMessage(limit.marker));
  const stop = locate(s.network, legs, limit.at);
  emit(s, `${limit.marker.name}: Fahrziel auf die Tafel begrenzt.`);
  return { edgeId: stop.edgeId, distance: stop.distance };
}
function scheduleReversal(s: GameState, c: Consist, goal: Goal) {
  if (!c.journey || !needsReversal(s, c, goal))
    throw Error('Vor neuem Fahrauftrag anhalten und Arbeiten abschließen.');
  stopConsist(s, c);
  c.reverseGoal = { edgeId: goal.edgeId, distance: goal.distance };
  emit(
    s,
    'Ziel liegt hinter der Lok: Betriebsbremsung, danach Richtungswechsel.',
  );
}
function turnAround(s: GameState, c: Consist) {
  cancelReservation(s, c);
  reverseConsist(s, c);
  emit(s, 'Ziel liegt hinter der Lok: Fahrtrichtung gewechselt.');
}
function approachSwitch(s: GameState, c: Consist, goal: JourneyTarget) {
  if (goal.arrival) throw Error(UNREACHABLE);
  for (const candidate of [c, reversedCopy(s, c)]) {
    if (!switchApproach(s, candidate, goal)) continue;
    const checked = checkJourneyPath(s, candidate, goal, 'all');
    if (candidate !== c) turnAround(s, c);
    return checked;
  }
  throw Error(UNREACHABLE);
}
function journeyGoal(s: GameState, c: Consist, goal: JourneyTarget): Journey {
  if (c.movementMode === 'train' && shuntingTrack(s.network, goal.edgeId))
    throw Error('Anschlüsse und Lokstation nur als Rangierfahrt befahren.');
  const plan = journeyPlan(s, c, goal);
  if (!plan) return approachSwitch(s, c, goal);
  const waypoint = plan.turns[0];
  const checked = checkJourneyPath(
    s,
    plan.reverse ? reversedCopy(s, c) : c,
    waypoint ?? goal,
  );
  if (plan.reverse) turnAround(s, c);
  if (!waypoint) return checked;
  if (plan.reverse)
    emit(s, 'Fahrauftrag mit Richtungswechseln über Wendepunkte geplant.');
  const final = { edgeId: goal.edgeId, distance: goal.distance };
  return goal.arrival
    ? { ...checked, final, arrival: goal.arrival }
    : { ...checked, final };
}
function queueGoal(s: GameState, c: Consist, goal: Goal) {
  if (
    s.shunting.some(
      (o) => o.status === 'running' && c.vehicleIds.includes(o.locomotiveId),
    )
  )
    throw Error('Laufenden Rangierauftrag zuerst anhalten.');
  const trial = structuredClone(s);
  journeyGoal(
    trial,
    trial.consists.find((other) => other.id === c.id)!,
    goal,
  );
  c.uncoupling!.nextGoal = { edgeId: goal.edgeId, distance: goal.distance };
  c.status = 'Abfahrt, sobald Fritz wieder auf der Bühne ist';
  emit(
    s,
    `Fahrziel ${s.network.edges[goal.edgeId].name} vorgemerkt. ${c.status}.`,
  );
}
export function driveTo(
  s: GameState,
  command: CommandOf<'driveTo'>,
  { automatic }: CommandContext,
  startImmediately = true,
) {
  const c = locomotiveFor(s, command.consistId, automatic);
  if (c.offstage || c.service || cargoBusy(s, c))
    throw Error('Vor neuem Fahrauftrag anhalten und Arbeiten abschließen.');
  validTarget(s, command);
  if (c.uncoupling) return queueGoal(s, c, command);
  if (c.speed > 0 || c.target !== null) return scheduleReversal(s, c, command);
  const goal = journeyGoal(s, c, command);
  cancelReservation(s, c);
  delete c.signalWait;
  c.stopReason = 'destination';
  c.journey = goal;
  c.plan = { ...c.journey };
  emit(
    s,
    `Fahrauftrag nach ${s.network.edges[goal.final?.edgeId ?? goal.edgeId].name}. Lok fährt bei freiem Fahrweg und gültiger Signalfreigabe.`,
  );
  if (startImmediately) driveJourney(s, c);
}
export function planMove(
  s: GameState,
  command: CommandOf<'planMove'>,
  { automatic }: CommandContext,
) {
  const c = locomotiveFor(s, command.consistId, automatic);
  stopped(s, c);
  const e = validTarget(s, command);
  delete c.journey;
  delete c.signalWait;
  c.plan = { edgeId: command.edgeId, distance: command.distance };
  c.status = 'Fahrziel vorgemerkt';
  emit(s, `${e.name}: Fahrziel gewählt. Jetzt Fahrstraße festlegen.`);
}
function setRouteApproach(s: GameState, c: Consist, plan: Goal) {
  const blocked = !automaticConsist(s, c)
    ? nextClosedSignal(s, c, plan.edgeId, plan.distance, true)
    : null;
  const front = locate(s.network, c.path, c.head);
  const direct = routeTo(s.network, front, plan.edgeId, plan.distance);
  return blocked && (s.interlockingMode === 'automatic' || !direct)
    ? blocked
    : null;
}
function waitBeforeApproach(
  s: GameState,
  c: Consist,
  signalId: string,
  plan: Goal,
): never {
  c.signalWait = { signalId, ...plan };
  c.stopReason = 'signal';
  c.status = signalWaitText(signalName(s.network, signalId));
  throw Error(
    `Signal ${signalName(s.network, signalId)}: Halt angefordert. Lok wartet davor.`,
  );
}
function lockSetRoute(
  s: GameState,
  c: Consist,
  r: RouteReservation,
  approachSignal: string | null,
  plan: Goal,
) {
  r.phase = 'set';
  if (approachSignal) {
    c.signalWait = { signalId: approachSignal, ...plan };
    c.stopReason = 'signal';
  }
  delete c.plan;
  c.status = 'Fahrstraße festgelegt';
  emit(
    s,
    `${r.id} verriegelt. Fahrt kann gestartet oder Fahrstraße aufgelöst werden.`,
  );
}
function reserveSetRoute(
  s: GameState,
  c: Consist,
  actual: Goal,
  automatic: boolean,
) {
  const previousPoints = s.network.switches.map((sw) => sw.active);
  if (s.interlockingMode === 'automatic')
    preparePoints(s, c, actual.edgeId, actual.distance);
  applyCommand(
    s,
    { type: 'move', consistId: c.id, ...actual },
    automatic || routeOperator(s, c),
    s.interlockingMode === 'manual',
  );
  const r = s.reservations.find((r) => r.consistId === c.id);
  if (!r) restorePoints(s, previousPoints);
  return r;
}
export function setRoute(
  s: GameState,
  command: CommandOf<'setRoute'>,
  { automatic }: CommandContext,
) {
  const c = s.consists.find((c) => c.id === command.consistId);
  if (!c?.plan) throw Error('Zuerst ein Fahrziel wählen.');
  guardOperator(s, c, automatic);
  stopped(s, c);
  const plan = c.plan;
  const approach = setRouteApproach(s, c, plan);
  if (approach && approach.ahead <= SIGNAL_STOP_DISTANCE + 0.05)
    waitBeforeApproach(s, c, approach.signalId, plan);
  const actual = approach ?? plan;
  const goal = { edgeId: actual.edgeId, distance: actual.distance };
  const r = reserveSetRoute(s, c, goal, automatic);
  if (r && c.target !== null)
    lockSetRoute(s, c, r, approach?.signalId ?? null, plan);
}
function waitAtClosedSignal(s: GameState, c: Consist, signalWait: SignalWait) {
  c.signalWait = signalWait;
  c.stopReason = 'signal';
  c.target = null;
  c.plan = { edgeId: signalWait.edgeId, distance: signalWait.distance };
  c.status = signalWaitText(signalName(s.network, signalWait.signalId));
  cancelReservation(s, c);
}
function replaceWithApproach(
  s: GameState,
  c: Consist,
  r: RouteReservation,
  signalWait: SignalWait,
  stop: number,
) {
  const proposed = {
    ...c,
    signalWait,
    target: stop,
    stopReason: 'signal' as const,
  };
  const approach = makeReservation(s, proposed);
  approach.phase = 'active';
  const conflict = reservationConflict(s, approach);
  if (conflict) throw Error(conflict);
  Object.assign(c, proposed);
  s.reservations = s.reservations.filter((x) => x !== r);
  s.reservations.push(approach);
  c.status = `Fährt bis Signal ${signalName(s.network, signalWait.signalId)}`;
  emit(
    s,
    `${r.id}: Fahrt bis ${SIGNAL_STOP_DISTANCE} m vor Signal ${signalName(s.network, signalWait.signalId)}.`,
  );
}
function approachClosedSignal(
  s: GameState,
  c: Consist,
  r: RouteReservation,
  closed: SignalAuthority,
) {
  if (automaticConsist(s, c))
    throw Error(
      `Signal ${signalName(s.network, closed.signalId)}: vor Fahrtstart auf Fahrt stellen.`,
    );
  const goal = locate(s.network, c.path, r.end),
    stop = closed.passAt - SIGNAL_STOP_DISTANCE;
  const signalWait = {
    signalId: closed.signalId,
    edgeId: goal.edgeId,
    distance: goal.distance,
  };
  if (stop <= c.head + 0.05) return waitAtClosedSignal(s, c, signalWait);
  replaceWithApproach(s, c, r, signalWait, stop);
}
export function startRoute(
  s: GameState,
  command: CommandOf<'startRoute'>,
  { automatic }: CommandContext,
) {
  const r = s.reservations.find((r) => r.id === command.routeId);
  if (!r || r.phase !== 'set') throw Error('Fahrstraße zuerst festlegen.');
  const c = s.consists.find((c) => c.id === r.consistId)!;
  guardOperator(s, c, automatic);
  const hold = transferHold(s, c.id);
  if (hold) throw Error(hold);
  const closed = r.signals
    .filter((a) => !signalEnabled(s, a.signalId, c.id))
    .sort((a, b) => a.passAt - b.passAt)[0];
  if (closed) return approachClosedSignal(s, c, r, closed);
  r.phase = 'active';
  c.status = 'Beschleunigt';
  emit(s, `${r.id}: Fahrt gestartet.`);
}
