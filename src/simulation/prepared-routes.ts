import {
  signalControlsMovement,
  stationForSignal,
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
export function buildPreparedRoute(
  s: GameState,
  signalId: string,
  edgeId: string,
  distance: number,
  planSwitches = false,
  usedBy?: string,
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
  let stopDistance = distance;
  // A shunting route may lead into an occupied track block: like a shunting
  // move it ends at the coupling position in front of the first vehicle
  // (1 m buffer gap), provided that position lies in the destination block.
  // Otherwise, and for every train route, the full route remains and the
  // admission check reports the occupied block.
  // A used route keeps its stored end; vehicles left inside it never shorten it.
  if (c.movementMode === 'shunt' && !usedBy) {
    const free = clearance(s, c);
    if (free > 1e-7 && free < route.distance - 1e-7) {
      const stop = locate(s.network, c.path, c.head + free),
        destination = blockAt(s.network, edgeId, distance);
      if (
        destination &&
        stop.index === c.path.length - 1 &&
        blockAt(s.network, stop.edgeId, stop.distance)?.id === destination.id
      ) {
        c.target = c.head + free;
        stopDistance = stop.distance;
      }
    }
  }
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
export function preparedMatches(
  s: GameState,
  c: Consist,
  r: RouteReservation,
  p: PreparedRoute,
  planSwitches = false,
) {
  // A used route (manual interlocking) never grants a further movement.
  if (p.usedBy) return false;
  const sameMode = r.mode === p.reservation.mode;
  // A locked main-signal route can secure shunting via its associated ground
  // signal. The actual reservation is rebuilt in shunt mode, without main
  // signal authority. The inverse (a train using a shunt route) is forbidden.
  const viaGroundSignal =
    r.mode === 'shunt' &&
    p.reservation.mode === 'train' &&
    associatedGroundSignals(s, p.signalId).some((sig) =>
      r.signals.some((a) => a.signalId === sig.id),
    );
  // An independent ground signal without own main signal (e.g. SpI) governs
  // trains as well: a train may continue over the route prepared from it by
  // the neighbouring box. Ground signals of a main signal station (SpW at A)
  // never replace the main signal route.
  const source = s.network.signals.find((sig) => sig.id === p.signalId)!;
  const independentGround =
    r.mode === 'train' &&
    p.reservation.mode === 'shunt' &&
    signalControlsMovement(s.network, source, 'train') &&
    !stationForSignal(s.network, source.id)?.mainSignalId &&
    r.signals.some((a) => a.signalId === p.signalId);
  if (
    !(sameMode && r.signals.some((a) => a.signalId === p.signalId)) &&
    !viaGroundSignal &&
    !independentGround
  )
    return false;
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
export function preparedTargetDistance(s: GameState, edgeId: string) {
  const edge = s.network.edges[edgeId];
  return edgeId === 'g1' ? 300 : Math.min(150, edge.geometry.length / 2);
}
