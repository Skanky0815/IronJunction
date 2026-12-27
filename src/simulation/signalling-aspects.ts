import { routeHp } from './signal-hp';
import { heldSignalRoute } from './route-levers';
import { shuntingTrack } from '../shared/level-interlocking';
import { blockSignalAspect } from './block-signals';
import {
  distantMain,
  groupMainForGround,
  trainMainForGround,
} from './interlocking-system';
import { associatedGroundSignals } from './prepared-routes';
import type { GameState, RouteReservation, Signal } from '../shared/types';
import { trainRouteObstruction } from './blocks';
import { userBeforeSignal } from './prepared-route-position';

export type SignalAspect = 'halt' | 'proceed' | 'diverging';

function authorizingReservations(s: GameState) {
  return [
    ...s.reservations,
    ...(s.preparedRoutes ?? [])
      .filter((p) => !p.usedBy)
      .map((p) => p.reservation),
  ];
}

function authorizesRunning(r: RouteReservation) {
  return r.phase === 'set' || r.phase === 'active';
}

function preparedTrainRouteReleasesGround(s: GameState, id: string) {
  return s.preparedRoutes.some(
    (p) =>
      !p.usedBy &&
      p.reservation.mode === 'train' &&
      associatedGroundSignals(s, p.signalId).some((sig) => sig.id === id),
  );
}

function preparedSlotRoute(s: GameState, id: string) {
  return s.preparedRoutes.find((p) => {
    const source = s.network.signals.find((sig) => sig.id === p.signalId);
    if (!source || groupMainForGround(s.network, source)?.id !== id)
      return false;
    if (shuntingTrack(s.network, p.edgeId)) return false;
    return !p.usedBy || userBeforeSignal(s, p, id);
  });
}

function ownRoute(s: GameState, id: string) {
  return (
    authorizingReservations(s).some(
      (r) => authorizesRunning(r) && r.signals.some((a) => a.signalId === id),
    ) ||
    preparedTrainRouteReleasesGround(s, id) ||
    !!preparedSlotRoute(s, id)
  );
}

export function signalHasRoute(s: GameState, id: string): boolean {
  if (ownRoute(s, id)) return true;
  const signal = s.network.signals.find((sig) => sig.id === id);
  const main = signal && trainMainForGround(s.network, signal);
  return !!main && ownRoute(s, main.id);
}

export function signalLocked(s: GameState, id: string) {
  return s.reservations.some(
    (r) => r.phase !== 'set' && r.signals.some((a) => a.signalId === id),
  );
}

function distantAspect(s: GameState, signal: Signal): SignalAspect {
  const main = distantMain(s.network, signal);
  return main && signalAspect(s, main.id) !== 'halt' ? 'proceed' : 'halt';
}

function routeBeforeSignal(s: GameState, id: string) {
  return authorizingReservations(s).find(
    (r) =>
      authorizesRunning(r) &&
      r.signals.some(
        (a) =>
          a.signalId === id &&
          (s.consists.find((c) => c.id === r.consistId)?.head ??
            r.headAtStart) <=
            a.passAt + 1e-7,
      ),
  );
}

function occupiedTrainBlock(
  s: GameState,
  signal: Signal,
  route: RouteReservation,
) {
  return (
    signal.kind === 'semaphore' &&
    route.mode === 'train' &&
    s.preparedRoutes.some((p) => p.reservation === route) &&
    trainRouteObstruction(s, route)
  );
}

export function signalOccupancy(s: GameState, id: string) {
  const signal = s.network.signals.find((sig) => sig.id === id);
  if (signal?.kind !== 'semaphore' || signal.blockPost) return null;
  const route = routeBeforeSignal(s, id);
  const block = route && occupiedTrainBlock(s, signal, route);
  if (!block) return null;
  const track = block.name.match(/^Gleis \d+(?= · |$)/)?.[0];
  const reason = `${track ?? block.name} belegt · Signal ${id} bleibt auf Halt`;
  return { reason, track };
}

function routeAspect(
  s: GameState,
  signal: Signal,
  route: RouteReservation,
): SignalAspect {
  return routeHp(s.network, signal, route.switches) === 2
    ? 'diverging'
    : 'proceed';
}

function slotRouteAspect(s: GameState, signal: Signal): SignalAspect {
  const p = preparedSlotRoute(s, signal.id);
  if (!p) return 'halt';
  const onward = p.reservation.sections.filter((x) => x.legIndex > 0);
  const consistId = p.usedBy ?? p.reservation.consistId;
  return trainRouteObstruction(s, { consistId, sections: onward })
    ? 'halt'
    : routeAspect(s, signal, p.reservation);
}

function ownAspect(s: GameState, signal: Signal): SignalAspect {
  if (!signal.enabled) return 'halt';
  const route = routeBeforeSignal(s, signal.id);
  if (route && occupiedTrainBlock(s, signal, route)) return 'halt';
  if (route) return routeAspect(s, signal, route);
  const held = heldSignalRoute(s, signal);
  if (held && (!signal.groupEdges || !userBeforeSignal(s, held, signal.id)))
    return routeAspect(s, signal, held.reservation);
  if (signal.kind === 'semaphore') return slotRouteAspect(s, signal);
  return preparedTrainRouteReleasesGround(s, signal.id) ? 'proceed' : 'halt';
}

export function signalAspect(s: GameState, id: string): SignalAspect {
  const signal = s.network.signals.find((x) => x.id === id);
  if (!signal) return 'halt';
  if (signal.kind === 'distant') return distantAspect(s, signal);
  if (signal.blockPost) return blockSignalAspect(s, signal);
  const combinedMain = trainMainForGround(s.network, signal);
  if (combinedMain && signalAspect(s, combinedMain.id) !== 'halt')
    return 'proceed';
  return ownAspect(s, signal);
}
