import { switchApproach } from './industry-stop';
import { shuntingHalt } from './shunting-signal';
import { transferHold } from './transfer-dispatch';
import {
  acceptAssignment,
  beforeSignal,
  entryGoal,
  platformAssignment,
  throughApproach,
  trainMayEnter,
} from './manual-entry';
import { signalName } from '../shared/signal-labels';
import { finishCraneJourney } from './crane-service-journey';
import { SIGNAL_STOP_DISTANCE } from './stop-distance';
import type {
  Consist,
  GameState,
  Leg,
  PreparedRoute,
  RouteReservation,
} from '../shared/types';
import { groupMainForGround } from './interlocking-system';
import { applyCommand } from './engine';
import { emit } from './engine-events';
import { cargoBusy } from './cargo';
import { locate, routeTo } from './track';
import { preparedMatches, associatedGroundSignals } from './prepared-routes';
import {
  acquireReservation,
  cancelReservation,
  clearance,
  makeReservation,
} from './signalling';
import { preparePoints } from './interlocking';
import { userBeforeSignal } from './prepared-route-position';
import { nextClosedSignal } from './signal-stops';
import { waitAfterError, waitForPoints } from './switch-radio';
import { limitAhead } from './stop-markers';
import { reportSignalHalt, targetName } from './signal-report';
import {
  captureRollback,
  restoreEvents,
  restoreRollback,
} from './engine-rollback';
import {
  signalEnabled,
  trainOnShuntingTrack,
  type Goal,
} from './engine-guards';

type SignalStop = NonNullable<ReturnType<typeof nextClosedSignal>>;
type Front = ReturnType<typeof locate>;
function wait(s: GameState, c: Consist, message: string) {
  if (c.status !== message) {
    c.status = message;
    emit(s, message);
  }
}
function manualAuthority(
  s: GameState,
  c: Consist,
  goal: Goal,
  direct: boolean,
) {
  const authorized = new Set<string>();
  if (s.interlockingMode !== 'manual') return authorized;
  for (const id of usedAuthority(s, c)) authorized.add(id);
  const front = locate(s.network, c.path, c.head);
  const onward = routeTo(s.network, front, goal.edgeId, goal.distance, !direct);
  if (!onward) return authorized;
  const proposed = {
    ...c,
    path: [...c.path.slice(0, front.index), ...onward.legs],
    target: c.head + onward.distance,
  };
  const full = makeReservation(s, proposed);
  for (const p of s.preparedRoutes.filter(
    (p) =>
      preparedMatches(s, proposed, full, p, !direct) && trainMayEnter(s, c, p),
  ))
    for (const id of preparedAuthority(s, p)) authorized.add(id);
  return authorized;
}
function preparedAuthority(s: GameState, p: PreparedRoute) {
  const source = s.network.signals.find((sig) => sig.id === p.signalId)!;
  const group = groupMainForGround(s.network, source);
  return [
    ...p.reservation.signals.map((a) => a.signalId),
    ...associatedGroundSignals(s, p.signalId).map((sig) => sig.id),
    ...(group ? [group.id] : []),
  ];
}
function usedAuthority(s: GameState, c: Consist) {
  return s.preparedRoutes
    .filter((p) => p.usedBy === c.id)
    .flatMap((p) =>
      preparedAuthority(s, p).filter((id) => userBeforeSignal(s, p, id)),
    );
}
function signalAhead(s: GameState, c: Consist, goal: Goal, direct: boolean) {
  const authorized = manualAuthority(s, c, goal, direct);
  return nextClosedSignal(
    s,
    c,
    goal.edgeId,
    goal.distance,
    s.interlockingMode === 'automatic' || !direct,
    s.interlockingMode === 'manual'
      ? (sig) => !sig.blockPost && !authorized.has(sig.id)
      : false,
  );
}
function extensionStopReason(
  free: number,
  distance: number,
  blocked: SignalStop | null,
) {
  if (free < distance - 1e-7) return 'occupied' as const;
  return blocked ? ('signal' as const) : ('destination' as const);
}
function extensionProposal(
  s: GameState,
  c: Consist,
  front: Front,
  destination: Goal,
  blocked: SignalStop | null,
) {
  const { edgeId, distance } = destination;
  const route = routeTo(s.network, front, edgeId, distance);
  if (!route) throw Error('Kein Fahrweg.');
  if (trainOnShuntingTrack(s, c, route.legs))
    throw Error('Nur als Rangierfahrt.');
  const proposed: Consist = {
    ...c,
    path: [...c.path.slice(0, front.index), ...route.legs],
    target: c.head + route.distance,
  };
  const end = proposed.target!;
  if (limitAhead(s, proposed.path, c.head, end, c.movementMode, c.id))
    throw Error('Haltetafel oder Prellbock.');
  const free = clearance(s, proposed);
  if (c.movementMode === 'train' && free < route.distance - 1e-7)
    throw Error('Fahrweg nicht frei.');
  proposed.stopReason = extensionStopReason(free, route.distance, blocked);
  proposed.target = c.head + Math.min(route.distance, free);
  return proposed;
}
function extendRunningOrder(
  s: GameState,
  c: Consist,
  front: Front,
  goal: Goal,
  blocked: SignalStop | null,
) {
  const destination = blocked ?? goal;
  if (s.interlockingMode === 'automatic')
    preparePoints(s, c, destination.edgeId, destination.distance);
  const proposed = extensionProposal(s, c, front, destination, blocked);
  if (proposed.target! <= c.target! + 1e-6) throw Error('Keine Verlängerung.');
  acquireReservation(s, proposed);
  Object.assign(c, proposed);
  if (blocked && c.stopReason === 'signal')
    c.signalWait = { signalId: blocked.signalId, ...goal };
  else delete c.signalWait;
  delete c.plan;
}
function continueThroughPoints(s: GameState, c: Consist) {
  const journey = c.journey;
  if (!journey || s.interlockingMode !== 'manual' || c.movementMode !== 'shunt')
    return;
  const end = c.path.at(-1)!;
  if (end.edgeId === journey.edgeId) return;
  const front = locate(s.network, c.path, c.head);
  const goal = journeyGoal(s, c, journey);
  const route = routeTo(s.network, front, goal.edgeId, goal.distance);
  if (!route || c.head + route.distance <= c.target! + 1e-6) return;
  const blocked = signalAhead(s, c, goal, true);
  const rollback = captureRollback(s);
  try {
    extendRunningOrder(s, c, front, goal, blocked);
  } catch {
    restoreRollback(s, rollback);
  }
}
function continueThroughSignal(s: GameState, c: Consist) {
  const waiting = c.signalWait;
  if (c.stopReason !== 'signal' || !waiting || c.target === null) return;
  if (s.reservations.find((r) => r.consistId === c.id)?.phase !== 'active')
    return;
  const assignment = platformAssignment(s, c);
  const journey = assignment?.goal ?? c.journey!;
  const goal = journeyGoal(s, c, journey);
  const front = locate(s.network, c.path, c.head);
  const direct = routeTo(s.network, front, goal.edgeId, goal.distance);
  if (!direct && s.interlockingMode === 'manual') return;
  const blocked = signalAhead(s, c, goal, !!direct);
  if (
    blocked?.signalId === waiting.signalId ||
    (blocked && blocked.ahead <= SIGNAL_STOP_DISTANCE + 0.05)
  )
    return;
  const rollback = captureRollback(s);
  try {
    extendRunningOrder(s, c, front, goal, blocked);
    acceptAssignment(s, c, assignment);
    restoreEvents(s, rollback);
    emit(
      s,
      `Signal ${signalName(s.network, waiting.signalId)} zeigt Fahrt: Fahrt wird fortgesetzt.`,
    );
  } catch {
    restoreRollback(s, rollback);
  }
}
export function followSetRouteFrom(s: GameState, c: Consist, signalId: string) {
  if (s.interlockingMode !== 'manual' || c.target === null || c.speed <= 0)
    return;
  if (c.stopReason !== 'destination' || !s.preparedRoutes.length) return;
  const signal = beforeSignal(s, c);
  if (!signal || (!c.journey && signal.id !== signalId)) return;
  const goal = entryGoal(s, c, signal.id);
  if (!goal) return;
  const proposed: Consist = {
    ...c,
    journey: goal,
    stopReason: 'signal',
    signalWait: { signalId: signal.id, ...goal },
  };
  continueThroughSignal(s, proposed);
  if (proposed.target === c.target) return;
  Object.assign(c, proposed);
  if (!proposed.signalWait) delete c.signalWait;
  delete c.plan;
}
function startSetJourney(s: GameState, current: RouteReservation) {
  if (
    current.signals.some(
      (a) => !signalEnabled(s, a.signalId, current.consistId),
    )
  )
    return;
  applyCommand(s, { type: 'startRoute', routeId: current.id }, true);
}
function waitBeforeSignal(
  s: GameState,
  c: Consist,
  goal: Goal,
  signalId: string,
  undirected: boolean,
) {
  if (c.signalWait?.signalId !== signalId)
    reportSignalHalt(s, c, signalId, targetName(s, goal));
  else if (c.waitingFor || Math.floor(s.time * 20) % 20 === 0)
    shuntingHalt(s, c, signalId);
  c.signalWait = { signalId, ...goal };
  c.plan = { ...goal };
  c.stopReason = 'signal';
  const hint =
    s.interlockingMode === 'manual' && undirected
      ? ' · Fahrweg / Weichen prüfen'
      : '';
  wait(s, c, `Wartet vor Signal ${signalName(s.network, signalId)}${hint}`);
}
function finishJourney(s: GameState, c: Consist) {
  delete c.plan;
  delete c.signalWait;
  c.stopReason = 'destination';
  wait(s, c, 'Ziel erreicht');
  finishCraneJourney(s, c);
}
function attemptJourneyMove(s: GameState, c: Consist, destination: Goal) {
  try {
    if (s.interlockingMode === 'automatic')
      preparePoints(s, c, destination.edgeId, destination.distance);
    applyCommand(
      s,
      {
        type: 'move',
        consistId: c.id,
        edgeId: destination.edgeId,
        distance: destination.distance,
      },
      true,
    );
    if (c.target === null)
      return s.events.at(-1)?.message ?? 'Fahrweg nicht frei.';
    return null;
  } catch (reason) {
    return reason instanceof Error ? reason.message : 'Fahrweg prüfen.';
  }
}
function moveJourney(
  s: GameState,
  c: Consist,
  goal: Goal,
  blocked: SignalStop | null,
) {
  const rollback = captureRollback(s);
  const error = attemptJourneyMove(s, c, blocked ?? goal);
  if (error) {
    restoreRollback(s, rollback);
    waitAfterError(s, c, blocked ?? goal, error);
    return;
  }
  if (blocked && c.stopReason !== 'occupied') {
    c.signalWait = { signalId: blocked.signalId, ...goal };
    c.stopReason = 'signal';
  }
}
export function atSetRouteEnd(s: GameState, c: Consist) {
  const goal = c.journey;
  if (!goal || s.interlockingMode !== 'manual') return false;
  if (c.stopReason !== 'destination') return false;
  const front = locate(s.network, c.path, c.head);
  const near = (edgeId: string, distance: number) =>
    edgeId === front.edgeId && Math.abs(distance - front.distance) < 0.05;
  return (
    !near(goal.edgeId, goal.distance) &&
    (c.movementMode === 'shunt' ||
      s.preparedRoutes.some(
        (p) => p.usedBy === c.id && near(p.edgeId, p.distance),
      ))
  );
}
function preparedRouteAhead(s: GameState, front: Front, p: PreparedRoute) {
  const same = (a: Leg, b: Leg) =>
    a.edgeId === b.edgeId && a.direction === b.direction;
  const route = routeTo(s.network, front, p.edgeId, p.distance);
  return (
    !!route &&
    route.distance > 0.05 &&
    (route.legs.some((leg) => same(leg, p.path[0])) ||
      p.path.some((leg) => same(leg, route.legs[0])))
  );
}
function setRouteToward(s: GameState, c: Consist, goal: Goal) {
  const front = locate(s.network, c.path, c.head);
  if (routeTo(s.network, front, goal.edgeId, goal.distance)) return null;
  const approach = throughApproach(s, c);
  if (approach) return approach;
  const set = s.preparedRoutes.find(
    (p) =>
      (!p.usedBy || p.usedBy === c.id) &&
      preparedRouteAhead(s, front, p) &&
      !!routeTo(
        s.network,
        {
          edgeId: p.edgeId,
          distance: p.distance,
          direction: p.path.at(-1)!.direction,
        },
        goal.edgeId,
        goal.distance,
        true,
      ),
  );
  return set
    ? { edgeId: set.edgeId, distance: set.distance }
    : switchApproach(s, c, goal);
}
function journeyGoal(s: GameState, c: Consist, journey: Goal) {
  if (s.interlockingMode !== 'manual') return journey;
  return setRouteToward(s, c, journey) ?? journey;
}
function driveStandingJourney(s: GameState, c: Consist, journey: Goal) {
  const goal = journeyGoal(s, c, journey);
  const via = goal !== journey;
  const front = locate(s.network, c.path, c.head);
  const direct = routeTo(s.network, front, goal.edgeId, goal.distance);
  const blocked = signalAhead(s, c, goal, !!direct);
  if (blocked && blocked.ahead <= SIGNAL_STOP_DISTANCE + 0.05)
    return waitBeforeSignal(s, c, journey, blocked.signalId, !direct);
  if (!direct && s.interlockingMode === 'manual' && !blocked)
    return waitForPoints(s, c, journey);
  if (direct && direct.distance < 0.05)
    return via ? undefined : finishJourney(s, c);
  moveJourney(s, c, goal, blocked);
}
export function driveJourney(s: GameState, c: Consist) {
  const goal = c.journey;
  if (!goal || c.offstage || c.service || cargoBusy(s, c)) return;
  const current = s.reservations.find((r) => r.consistId === c.id);
  if (c.speed === 0 && transferHold(s, c.id)) return;
  if (current?.phase === 'set') return startSetJourney(s, current);
  if (c.target !== null && c.speed > 0)
    return c.stopReason === 'destination' && current?.phase === 'active'
      ? continueThroughPoints(s, c)
      : continueThroughSignal(s, c);
  if (c.target !== null || c.speed > 0) return;
  if (current) cancelReservation(s, c);
  const assignment = platformAssignment(s, c);
  driveStandingJourney(s, c, assignment?.goal ?? goal);
  acceptAssignment(s, c, assignment);
}
export function tickJourneys(s: GameState) {
  for (const c of s.consists) driveJourney(s, c);
}
