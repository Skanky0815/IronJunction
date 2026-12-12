import { industryStop } from './industry-stop';
import {
  signalControlsMovement,
  stationGroundSignals,
} from './interlocking-system';
import type {
  Consist,
  GameState,
  PreparedRoute,
  RouteReservation,
} from '../shared/types';
import { locate, routeTo } from './track';
import { clearance, makeReservation } from './signalling';
import { blockAt } from './blocks';
import { usesShuntingOnlyTrack } from './engine-guards';
export function associatedGroundSignals(s: GameState, signalId: string) {
  return stationGroundSignals(s.network, signalId);
}
export function preparedVehicle(s: GameState, signalId: string): Consist {
  const signal = s.network.signals.find((sig) => sig.id === signalId);
  if (!signal) throw Error('Unbekanntes Startsignal.');
  if (signal.kind === 'distant')
    throw Error('Vorsignale stellen keine Fahrstraße frei.');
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
type PlannedRoute = NonNullable<ReturnType<typeof routeTo>>;

function validateTarget(s: GameState, edgeId: string, distance: number) {
  const edge = s.network.edges[edgeId];
  if (
    !edge ||
    !Number.isFinite(distance) ||
    distance < 0 ||
    distance > edge.geometry.length
  )
    throw Error('Ungültiges Zielgleis oder Haltepunkt.');
}

function planRoute(
  s: GameState,
  c: Consist,
  [edgeId, distance]: [string, number],
  planSwitches: boolean,
): PlannedRoute {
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
    usesShuntingOnlyTrack(s.network, route.legs)
  )
    throw Error(
      'Anschlüsse und Lokstation nur als Rangierfahrstraße vorbereiten.',
    );
  if (industryStop(s, route.legs, c.head, c.head + route.distance))
    throw Error('Fahrstraße endet vor der Handweiche.');
  return route;
}

function stopBeforeObstacle(
  s: GameState,
  planSwitches: boolean,
  c: Consist,
  route: PlannedRoute,
  [edgeId, distance]: [string, number],
) {
  const free = clearance(s, c);
  if (!(free > 1e-7 && free < route.distance - 1e-7)) return distance;
  const stop = locate(s.network, c.path, c.head + free),
    destination = blockAt(s.network, edgeId, distance);
  if (
    !destination ||
    stop.index !== c.path.length - 1 ||
    blockAt(s.network, stop.edgeId, stop.distance)?.id !== destination.id
  )
    return distance;
  c.target =
    c.head + planRoute(s, c, [edgeId, stop.distance], planSwitches).distance;
  return stop.distance;
}

function allowsCoupling(s: GameState, c: Consist, signalId: string) {
  if (
    signalId === 'SpI' &&
    c.path.some((leg) =>
      s.network.lines.some((line) => line.edges.includes(leg.edgeId)),
    )
  )
    return false;
  return (
    c.movementMode === 'shunt' ||
    (s.interlockingMode === 'manual' &&
      associatedGroundSignals(s, signalId).length > 0)
  );
}

export function buildPreparedRoute(
  s: GameState,
  signalId: string,
  edgeId: string,
  distance: number,
  planSwitches = false,
  usedBy?: string,
): PreparedRoute {
  const c = preparedVehicle(s, signalId);
  validateTarget(s, edgeId, distance);
  const route = planRoute(s, c, [edgeId, distance], planSwitches);
  c.path = route.legs;
  c.target = c.head + route.distance;
  const stopDistance =
    !usedBy && allowsCoupling(s, c, signalId)
      ? stopBeforeObstacle(s, planSwitches, c, route, [edgeId, distance])
      : distance;
  const reservation = makeReservation(s, c, c.head, c.head);
  reservation.id = c.id;
  reservation.phase = 'set';
  return {
    id: c.id,
    signalId,
    edgeId,
    distance: stopDistance,
    path: route.legs,
    reservation,
    ...(usedBy ? { usedBy } : {}),
  };
}

function preparedAuthorizes(
  s: GameState,
  r: RouteReservation,
  p: PreparedRoute,
) {
  const sameMode = r.mode === p.reservation.mode;
  const viaGroundSignal =
    r.mode === 'shunt' &&
    p.reservation.mode === 'train' &&
    associatedGroundSignals(s, p.signalId).some((sig) =>
      r.signals.some((a) => a.signalId === sig.id),
    );
  const source = s.network.signals.find((sig) => sig.id === p.signalId)!;
  const independentGround =
    r.mode === 'train' &&
    p.reservation.mode === 'shunt' &&
    signalControlsMovement(s.network, source, 'train') &&
    r.signals[0]?.signalId === p.signalId;
  return (
    (sameMode && r.signals.some((a) => a.signalId === p.signalId)) ||
    viaGroundSignal ||
    independentGround
  );
}

export function preparedMatches(
  s: GameState,
  c: Consist,
  r: RouteReservation,
  p: PreparedRoute,
  planSwitches = false,
) {
  if (p.usedBy || !preparedAuthorizes(s, r, p)) return false;
  const end = locate(s.network, c.path, r.end);
  const signal = s.network.signals.find((sig) => sig.id === p.signalId)!;
  const route = routeTo(
    s.network,
    signal.position,
    end.edgeId,
    end.distance,
    planSwitches,
  );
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
