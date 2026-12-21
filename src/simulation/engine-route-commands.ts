import { warnRoute } from './route-advice';
import { signalName } from '../shared/signal-labels';
import type {
  Consist,
  GameState,
  PreparedRoute,
  RouteReservation,
} from '../shared/types';
import { lineConflict, takeLinePermission } from './line-blocks';
import {
  associatedGroundSignals,
  buildPreparedRoute,
  preparedVehicle,
} from './prepared-routes';
import { detectRoute, signalPath } from './detected-routes';
import { groupMainForGround } from './interlocking-system';
import { preparePoints, routeOperator } from './interlocking';
import { automaticConsist } from './freight';
import { locate } from './track';
import {
  admissionConflict,
  blockedRouteHint,
  canReleaseMoving,
  cancelReservation,
  reservationConflict,
} from './signalling';
import { emit } from './engine-events';
import { restorePoints } from './engine-rollback';
import type { CommandContext, CommandOf } from './engine-command-types';

function admitPreparedRoute(s: GameState, route: PreparedRoute) {
  const conflict =
    reservationConflict(s, route.reservation) ??
    lineConflict(s, route.reservation, route.path);
  if (conflict) throw Error(conflict);
  const notice = admissionConflict(s, route.reservation, route.path);
  s.preparedRoutes.push(route);
  for (const message of takeLinePermission(s, route.reservation, route.path))
    emit(s, message);
  return notice;
}
function routeAlreadyLocked(s: GameState, signalId: string) {
  return (
    s.preparedRoutes.some((p) => p.signalId === signalId) ||
    s.reservations.some((r) => r.signals.some((a) => a.signalId === signalId))
  );
}
function detectedRouteFor(
  s: GameState,
  command: CommandOf<'lockDetectedRoute'>,
) {
  if (routeAlreadyLocked(s, command.signalId))
    throw Error('Diese Fahrstraße ist bereits gesperrt.');
  const route = detectRoute(s, command.signalId);
  if (!route)
    throw Error('Kein durchgehender Fahrweg eingestellt. Weichenlage prüfen.');
  if (command.expectedEdgeId && route.edgeId !== command.expectedEdgeId)
    throw Error('Weichenlage geändert. Angezeigte Fahrstraße erneut prüfen.');
  return route;
}
export function lockDetectedRoute(
  s: GameState,
  command: CommandOf<'lockDetectedRoute'>,
) {
  const route = detectedRouteFor(s, command);
  const notice = admitPreparedRoute(s, route);
  const signal = s.network.signals.find((sig) => sig.id === command.signalId)!;
  signal.enabled = false;
  for (const sig of associatedGroundSignals(s, command.signalId))
    sig.enabled = false;
  const group = groupMainForGround(s.network, signal);
  if (group) group.enabled = false;
  const locked = `Signal ${signalName(s.network, route.signalId)} → ${s.network.edges[route.edgeId].name}: Fahrstraße gesperrt.`;
  emit(
    s,
    notice
      ? `${locked} Hinweis: ${blockedRouteHint(s, route.signalId, notice)}`
      : `${locked} Jetzt Signal freigeben.`,
    notice ? 'info' : 'success',
  );
  warnRoute(s, route);
}
function buildAndAdmit(s: GameState, command: CommandOf<'prepareRoute'>) {
  if (s.preparedRoutes.some((p) => p.signalId === command.signalId))
    throw Error('Für dieses Signal ist bereits eine Fahrstraße vorbereitet.');
  if (s.interlockingMode === 'automatic')
    preparePoints(
      s,
      preparedVehicle(s, command.signalId),
      command.edgeId,
      command.distance,
      signalPath(s.network, command.signalId, command.edgeId, command.distance),
    );
  const route = buildPreparedRoute(
    s,
    command.signalId,
    command.edgeId,
    command.distance,
  );
  return { route, notice: admitPreparedRoute(s, route) };
}
export function prepareRoute(s: GameState, command: CommandOf<'prepareRoute'>) {
  const previous = s.network.switches.map((sw) => sw.active);
  try {
    const { route, notice } = buildAndAdmit(s, command);
    const hint = notice
      ? ` Hinweis: ${blockedRouteHint(s, route.signalId, notice)}`
      : '';
    emit(
      s,
      `${route.id}: Signal ${signalName(s.network, route.signalId)} → ${s.network.edges[route.edgeId].name} festgelegt.${hint}`,
      notice ? 'info' : 'success',
    );
    warnRoute(s, route);
  } catch (error) {
    restorePoints(s, previous);
    throw error;
  }
}
export function releasePreparedRoute(
  s: GameState,
  command: CommandOf<'releasePreparedRoute'>,
) {
  const route = s.preparedRoutes.find((p) => p.id === command.routeId);
  if (!route) throw Error('Vorbereitete Fahrstraße nicht gefunden.');
  s.preparedRoutes = s.preparedRoutes.filter((p) => p !== route);
  emit(
    s,
    route.usedBy
      ? `${route.id}: befahrene Fahrstraße aufgelöst.`
      : `${route.id}: vorbereitete Fahrstraße aufgelöst.`,
    'success',
  );
}
function releaseMovingRoute(s: GameState, r: RouteReservation) {
  if (!canReleaseMoving(r))
    throw Error('Letzter Wagen muss alle Weichenbereiche räumen.');
  r.released = true;
  emit(
    s,
    `${r.id}: Fahrstraße aufgelöst. Die Fahrterlaubnis bis zum Halt bleibt gesichert.`,
    'success',
  );
}
function keepPlannedGoal(s: GameState, owner: Consist) {
  const p = locate(s.network, owner.path, owner.target!);
  owner.plan = owner.signalWait
    ? {
        edgeId: owner.signalWait.edgeId,
        distance: owner.signalWait.distance,
      }
    : { edgeId: p.edgeId, distance: p.distance };
  delete owner.signalWait;
  owner.stopReason = 'destination';
}
function releaseStandingRoute(
  s: GameState,
  r: RouteReservation,
  owner: Consist,
) {
  if (r.phase === 'set' && owner.target !== null) keepPlannedGoal(s, owner);
  delete owner.journey;
  owner.target = null;
  owner.speed = 0;
  owner.acceleration = 0;
  if (r.phase === 'set') owner.status = 'Fahrstraße aufgelöst';
  cancelReservation(s, owner);
  emit(
    s,
    `${r.id}: Fahrstraße manuell aufgelöst. Belegte Weichen bleiben gesperrt.`,
    'success',
  );
}
export function releaseRoute(
  s: GameState,
  command: CommandOf<'releaseRoute'>,
  { automatic }: CommandContext,
) {
  const r = s.reservations.find((r) => r.id === command.routeId);
  if (!r) throw Error('Fahrstraße nicht gefunden.');
  const owner = s.consists.find((c) => c.id === r.consistId)!;
  if (!automatic && automaticConsist(s, owner) && !routeOperator(s, owner))
    throw Error('Fahrstraße wird vom Streckendienst bedient.');
  if (r.phase === 'active' || owner.speed > 0) releaseMovingRoute(s, r);
  else releaseStandingRoute(s, r, owner);
}
