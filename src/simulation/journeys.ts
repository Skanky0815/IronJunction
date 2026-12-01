import type { Consist, GameState } from '../shared/types';
import { applyCommand, emit } from './engine';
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
import { nextClosedSignal } from './signal-stops';
import { limitAhead } from './stop-markers';
function wait(s: GameState, c: Consist, message: string) {
  if (c.status !== message) {
    c.status = message;
    emit(s, message);
  }
}
// Signals authorized for this journey in the manual interlocking: those of
// prepared routes matching the whole remaining way (and their ground signals).
function manualAuthority(
  s: GameState,
  c: Consist,
  goal: { edgeId: string; distance: number },
  direct: boolean,
) {
  const authorized = new Set<string>();
  const front = locate(s.network, c.path, c.head);
  const onward = routeTo(s.network, front, goal.edgeId, goal.distance, !direct);
  if (s.interlockingMode !== 'manual' || !onward) return authorized;
  const proposed = {
    ...c,
    path: [...c.path.slice(0, front.index), ...onward.legs],
    target: c.head + onward.distance,
  };
  const full = makeReservation(s, proposed);
  for (const p of s.preparedRoutes.filter((p) =>
    preparedMatches(s, proposed, full, p, !direct),
  )) {
    for (const a of p.reservation.signals) authorized.add(a.signalId);
    for (const sig of associatedGroundSignals(s, p.signalId))
      authorized.add(sig.id);
  }
  return authorized;
}
// A journey approaching a stop in front of a signal continues without
// braking once that signal shows proceed: the running order is extended
// atomically from the current position, keeping the speed. If the extension
// is not possible, the existing stop remains unchanged.
function continueThroughSignal(s: GameState, c: Consist) {
  const goal = c.journey!,
    wait = c.signalWait;
  if (c.stopReason !== 'signal' || !wait || c.target === null) return;
  if (s.reservations.find((r) => r.consistId === c.id)?.phase !== 'active')
    return;
  const front = locate(s.network, c.path, c.head);
  const direct = routeTo(s.network, front, goal.edgeId, goal.distance);
  if (!direct && s.interlockingMode === 'manual') return;
  const authorized = manualAuthority(s, c, goal, !!direct);
  const blocked = nextClosedSignal(
    s,
    c,
    goal.edgeId,
    goal.distance,
    s.interlockingMode === 'automatic' || !direct,
    s.interlockingMode === 'manual' ? (sig) => !authorized.has(sig.id) : false,
  );
  if (blocked?.signalId === wait.signalId || (blocked && blocked.ahead <= 5.05))
    return;
  const destination = blocked ?? goal,
    points = s.network.switches.map((sw) => sw.active),
    previousEvents = [...s.events],
    previousId = s.nextId;
  try {
    if (s.interlockingMode === 'automatic')
      preparePoints(s, c, destination.edgeId, destination.distance);
    const route = routeTo(
      s.network,
      front,
      destination.edgeId,
      destination.distance,
    );
    if (!route) throw Error('Kein Fahrweg.');
    if (
      c.movementMode === 'train' &&
      route.legs.some((l) =>
        ['depot', 'saw', 'mine', 'works'].includes(l.edgeId),
      )
    )
      throw Error('Nur als Rangierfahrt.');
    const proposed: Consist = {
      ...c,
      path: [...c.path.slice(0, front.index), ...route.legs],
      target: c.head + route.distance,
    };
    if (limitAhead(s, proposed.path, c.head, proposed.target!, c.movementMode))
      throw Error('Haltetafel oder Prellbock.');
    const free = clearance(s, proposed);
    if (c.movementMode === 'train' && free < route.distance - 1e-7)
      throw Error('Fahrweg nicht frei.');
    proposed.stopReason =
      free < route.distance - 1e-7
        ? 'occupied'
        : blocked
          ? 'signal'
          : 'destination';
    proposed.target = c.head + Math.min(route.distance, free);
    if (proposed.target <= c.target + 1e-6) throw Error('Keine Verlängerung.');
    acquireReservation(s, proposed);
    Object.assign(c, proposed);
    if (blocked && c.stopReason === 'signal')
      c.signalWait = { signalId: blocked.signalId, ...goal };
    else delete c.signalWait;
    delete c.plan;
    s.events = previousEvents;
    s.nextId = previousId;
    emit(s, `Signal ${wait.signalId} zeigt Fahrt: Fahrt wird fortgesetzt.`);
  } catch {
    s.network.switches.forEach((sw, i) => (sw.active = points[i]));
    s.events = previousEvents;
    s.nextId = previousId;
  }
}
export function driveJourney(s: GameState, c: Consist) {
  const goal = c.journey;
  if (!goal || c.offstage || c.service || cargoBusy(s, c)) return;
  const current = s.reservations.find((r) => r.consistId === c.id);
  if (current?.phase === 'set') {
    if (
      current.signals.some(
        (a) => !s.network.signals.find((sig) => sig.id === a.signalId)?.enabled,
      )
    )
      return;
    applyCommand(s, { type: 'startRoute', routeId: current.id }, true);
    return;
  }
  if (c.target !== null && c.speed > 0) {
    continueThroughSignal(s, c);
    return;
  }
  if (c.target !== null || c.speed > 0) return;
  if (current) cancelReservation(s, c);
  const front = locate(s.network, c.path, c.head);
  const direct = routeTo(s.network, front, goal.edgeId, goal.distance);
  // Inspect a possible onward route only to identify prepared approach authority.
  // The actual move still checks the current points up to the first stop signal.
  const authorized = manualAuthority(s, c, goal, !!direct);
  const blocked = nextClosedSignal(
    s,
    c,
    goal.edgeId,
    goal.distance,
    s.interlockingMode === 'automatic' || !direct,
    s.interlockingMode === 'manual' ? (sig) => !authorized.has(sig.id) : false,
  );
  if (blocked && blocked.ahead <= 5.05) {
    c.signalWait = { signalId: blocked.signalId, ...goal };
    c.plan = { ...goal };
    c.stopReason = 'signal';
    wait(
      s,
      c,
      `Wartet vor Signal ${blocked.signalId}${s.interlockingMode === 'manual' && !direct ? ' · Fahrweg / Weichen prüfen' : ''}`,
    );
    return;
  }
  if (!direct && s.interlockingMode === 'manual' && !blocked) {
    wait(
      s,
      c,
      'Wartet auf passenden Fahrweg · Weichen stellen oder Fahrstraße vorbereiten.',
    );
    return;
  }
  if (direct && direct.distance < 0.05) {
    delete c.journey;
    delete c.plan;
    delete c.signalWait;
    c.stopReason = 'destination';
    wait(s, c, 'Ziel erreicht');
    return;
  }
  const destination = blocked ?? goal,
    points = s.network.switches.map((sw) => sw.active);
  const previousEvents = [...s.events],
    previousId = s.nextId;
  let error: string | null = null;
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
      error = s.events.at(-1)?.message ?? 'Fahrweg nicht frei.';
  } catch (reason) {
    error = reason instanceof Error ? reason.message : 'Fahrweg prüfen.';
  }
  if (error) {
    s.network.switches.forEach((sw, i) => (sw.active = points[i]));
    s.events = previousEvents;
    s.nextId = previousId;
    wait(s, c, `Wartet: ${error}`);
    return;
  }
  if (blocked && c.stopReason !== 'occupied') {
    c.signalWait = { signalId: blocked.signalId, ...goal };
    c.stopReason = 'signal';
  }
}
export function tickJourneys(s: GameState) {
  for (const c of s.consists) driveJourney(s, c);
}
