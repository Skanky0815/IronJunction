import type {
  Consist,
  GameState,
  PreparedRoute,
  RouteReservation,
} from '../shared/types';
import { locate, routeTo } from './track';
import { makeReservation } from './signalling';
export function approachSignals(s: GameState, signalId: string) {
  const origin = s.network.signals.find((sig) => sig.id === signalId);
  if (!origin || origin.kind !== 'semaphore') return [];
  return s.network.signals.filter((sig) => {
    const gap =
      (origin.position.distance - sig.position.distance) *
      origin.position.direction;
    return (
      sig.kind === 'ground' &&
      sig.position.edgeId === origin.position.edgeId &&
      sig.position.direction === origin.position.direction &&
      gap >= 0 &&
      gap <= 5
    );
  });
}
export function preparedVehicle(s: GameState, signalId: string): Consist {
  const signal = s.network.signals.find((sig) => sig.id === signalId);
  if (!signal) throw Error('Unbekanntes Startsignal.');
  return {
    id: `V-${signalId}`,
    vehicleIds: [],
    path: [
      { edgeId: signal.position.edgeId, direction: signal.position.direction },
    ],
    head:
      signal.position.direction === 1
        ? signal.position.distance
        : s.network.edges[signal.position.edgeId].geometry.length -
          signal.position.distance,
    target: null,
    speed: 0,
    acceleration: 0,
    movementMode: signal.kind === 'ground' ? 'shunt' : 'train',
    stopReason: 'destination',
    status: 'Vorbereitete Fahrstraße',
  };
}
export function buildPreparedRoute(
  s: GameState,
  signalId: string,
  edgeId: string,
  distance: number,
  planSwitches = false,
): PreparedRoute {
  const c = preparedVehicle(s, signalId),
    edge = s.network.edges[edgeId];
  if (
    !edge ||
    !Number.isFinite(distance) ||
    distance < 0 ||
    distance > edge.geometry.length
  )
    throw Error('Ungültiges Zielgleis oder Haltepunkt.');
  const route = routeTo(
    s.network,
    locate(s.network, c.path, c.head),
    edgeId,
    distance,
    planSwitches,
  );
  if (!route || route.distance < 0.05)
    throw Error('Kein Fahrweg vom Signal zum Ziel. Weichenstellung prüfen.');
  if (
    c.movementMode === 'train' &&
    route.legs.some((l) => ['depot', 'saw', 'mine'].includes(l.edgeId))
  )
    throw Error(
      'Anschlüsse und Lokstation nur als Rangierfahrstraße vorbereiten.',
    );
  c.path = route.legs;
  c.target = c.head + route.distance;
  const reservation = makeReservation(s, c, c.head, c.head);
  reservation.id = c.id;
  reservation.phase = 'set';
  return {
    id: c.id,
    signalId,
    edgeId,
    distance,
    path: route.legs,
    reservation,
  };
}
export function preparedMatches(
  s: GameState,
  c: Consist,
  r: RouteReservation,
  p: PreparedRoute,
) {
  const sameMode = r.mode === p.reservation.mode;
  // A locked main-signal route can secure shunting via its associated ground
  // signal. The actual reservation is rebuilt in shunt mode, without main
  // signal authority. The inverse (a train using a shunt route) is forbidden.
  const viaGroundSignal =
    r.mode === 'shunt' &&
    p.reservation.mode === 'train' &&
    approachSignals(s, p.signalId).some((sig) =>
      r.signals.some((a) => a.signalId === sig.id),
    );
  if (
    !(sameMode && r.signals.some((a) => a.signalId === p.signalId)) &&
    !viaGroundSignal
  )
    return false;
  const end = locate(s.network, c.path, r.end);
  const signal = s.network.signals.find((sig) => sig.id === p.signalId)!;
  const route = routeTo(s.network, signal.position, end.edgeId, end.distance);
  if (!route) return false;
  const count = Math.min(route.legs.length, p.path.length);
  return route.legs
    .slice(0, count)
    .every(
      (leg, i) =>
        leg.edgeId === p.path[i].edgeId &&
        leg.direction === p.path[i].direction,
    );
}
export function preparedTargetDistance(s: GameState, edgeId: string) {
  const edge = s.network.edges[edgeId];
  return edgeId === 'g1' ? 300 : Math.min(150, edge.geometry.length / 2);
}
