import { signalName } from '../shared/signal-labels';
import type { GameState, RouteReservation, Signal } from '../shared/types';
import { blockAt, blockTouches } from './blocks';
import { occupantsLabel, routeLabel } from './labels';
import { lineState } from './line-blocks';
import type { LineDirection } from './line-blocks';
import { occupancy } from './track';
import { virtualConflict } from './virtual-line-dispatch';

function lineOfEdge(s: GameState, edgeId: string) {
  return s.network.lines.find((line) => line.edges.includes(edgeId))?.id;
}

export function blockPostState(s: GameState, postId: string) {
  return s.blockPosts?.find((p) => p.id === postId);
}

function direction(signal: Signal): LineDirection {
  return signal.position.direction === 1 ? 'outbound' : 'inbound';
}

function blockAhead(s: GameState, signal: Signal) {
  const { edgeId, distance, direction: dir } = signal.position;
  return blockAt(s.network, edgeId, distance + dir);
}

function foreignRoutes(s: GameState, consistId?: string) {
  return [
    ...s.reservations.filter((r) => r.consistId !== consistId),
    ...s.preparedRoutes
      .filter((p) => p.usedBy !== consistId)
      .map((p) => p.reservation),
  ];
}

function occupiedReason(s: GameState, signal: Signal, consistId?: string) {
  const block = blockAhead(s, signal);
  if (!block) return null;
  const others = occupancy(s)
    .filter((o) => o.consistId !== consistId && blockTouches(block, o))
    .map((o) => o.consistId);
  if (others.length)
    return `Blocksignal ${signalName(s.network, signal.id)}: Block belegt durch ${occupantsLabel(s, others)}.`;
  const route = foreignRoutes(s, consistId).find((r) =>
    r.sections.some((section) => blockTouches(block, section)),
  );
  return route
    ? `Blocksignal ${signalName(s.network, signal.id)}: Block durch Fahrstraße ${routeLabel(s, route)} beansprucht.`
    : null;
}

export function blockSignalReason(
  s: GameState,
  signal: Signal,
  consistId?: string,
) {
  const post = blockPostState(s, signal.blockPost!);
  if (post && !post.automatic && !signal.enabled)
    return `Blocksignal ${signalName(s.network, signal.id)}: Blockstelle ${post.id} bedient von Hand, Hebel auf Halt.`;
  const line = lineOfEdge(s, signal.position.edgeId);
  const virtual =
    line && direction(signal) === 'outbound'
      ? virtualConflict(s, lineState(s, line), 'outbound', consistId)
      : null;
  if (virtual)
    return `Blocksignal ${signalName(s.network, signal.id)}: ${virtual}`;
  return occupiedReason(s, signal, consistId);
}

function authorizingReservation(s: GameState, signal: Signal) {
  return s.reservations.find((r: RouteReservation) => {
    const head =
      s.consists.find((c) => c.id === r.consistId)?.head ?? r.headAtStart;
    return r.signals.some(
      (a) => a.signalId === signal.id && head <= a.passAt + 1e-7,
    );
  });
}

export function blockSignalAspect(s: GameState, signal: Signal) {
  const holder = authorizingReservation(s, signal);
  if (blockSignalReason(s, signal, holder?.consistId)) return 'halt' as const;
  const line = lineOfEdge(s, signal.position.edgeId);
  if (!holder && line && lineState(s, line).direction !== direction(signal))
    return 'halt' as const;
  return 'proceed' as const;
}

export function blockPostBusy(s: GameState, postId: string) {
  const ids = s.network.signals
    .filter((sig) => sig.blockPost === postId)
    .map((sig) => sig.id);
  return s.reservations.find((r) =>
    r.signals.some((a) => ids.includes(a.signalId)),
  );
}
