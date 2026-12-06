import type {
  Consist,
  GameState,
  Leg,
  Network,
  Station,
  StopMarker,
} from '../shared/types';
import { consistLength, locate, occupancy, routeTo } from './track';
import { otherReservations } from './signalling-conflicts';
import { stopBoard } from './stop-markers';

export function stationOf(network: Network, id?: string): Station {
  const station = id
    ? network.stations?.find((station) => station.id === id)
    : network.stations?.[0];
  if (!station) throw Error('Kein passender Bahnhof im Gleisnetz.');
  return station;
}

function routesAhead(s: GameState, c: Consist): Leg[] {
  const front = locate(s.network, c.path, c.head);
  const legs: Leg[] = [],
    used = new Set<string>();
  let at: Leg = { edgeId: front.edgeId, direction: front.direction };
  for (;;) {
    const route = s.preparedRoutes.find(
      (r) =>
        !used.has(r.id) &&
        (!r.usedBy || r.usedBy === c.id) &&
        r.path[0]?.edgeId === at.edgeId &&
        r.path[0].direction === at.direction,
    );
    if (!route) return legs;
    used.add(route.id);
    legs.push(...route.path);
    at = route.path.at(-1)!;
  }
}

export function stationStopAhead(s: GameState, c: Consist, station?: Station) {
  for (const leg of routesAhead(s, c)) {
    const marker = s.network.stopMarkers.find(
      (m) =>
        m.kind === 'stop' &&
        m.position.edgeId === leg.edgeId &&
        m.position.direction === leg.direction &&
        (!station || station.trackIds.includes(m.position.edgeId)),
    );
    if (marker) return marker;
  }
}

export function stationApproach(s: GameState, c: Consist) {
  const front = locate(s.network, c.path, c.head);
  const route = s.preparedRoutes.find(
    (r) =>
      (!r.usedBy || r.usedBy === c.id) &&
      r.path[0]?.edgeId === front.edgeId &&
      r.path[0].direction === front.direction,
  );
  return route && { edgeId: route.edgeId, distance: route.distance };
}

export function stationTrackFree(
  s: GameState,
  c: Consist,
  edgeId: string,
  preparedArrival = false,
) {
  return (
    !occupancy(s).some((o) => o.edgeId === edgeId && o.consistId !== c.id) &&
    !(preparedArrival ? s.reservations : otherReservations(s, c.id)).some(
      (r) =>
        r.consistId !== c.id &&
        r.sections.some((section) => section.edgeId === edgeId),
    )
  );
}

function arrivalCandidate(s: GameState, c: Consist, edgeId: string) {
  const front = locate(s.network, c.path, c.head);
  const marker = s.network.stopMarkers
    .filter((m) => m.kind === 'stop' && m.position.edgeId === edgeId)
    .find(
      (m) =>
        routeTo(s.network, front, edgeId, m.position.distance, true)?.legs.at(
          -1,
        )?.direction === m.position.direction,
    );
  if (!marker) return null;
  const { distance, direction } = marker.position;
  const tail = distance - direction * consistLength(s, c);
  if (!fitsStationTrack(s.network, edgeId, distance, tail)) return null;
  const route = routeTo(s.network, front, edgeId, distance, true)!;
  return { marker, distance: route.distance };
}

export function stationArrival(
  s: GameState,
  c: Consist,
  station: Station,
  tracks = station.freightTrackIds,
): StopMarker | undefined {
  if (s.interlockingMode === 'manual') return stationStopAhead(s, c, station);
  return tracks
    .filter((edge) => stationTrackFree(s, c, edge))
    .map((edge) => arrivalCandidate(s, c, edge))
    .filter((candidate) => candidate !== null)
    .sort((a, b) => a.distance - b.distance)[0]?.marker;
}

export function stationHalt(
  network: Network,
  edgeId: string,
  direction: 1 | -1,
) {
  const marker = stopBoard(network, edgeId, direction, ['stop']);
  if (!marker) throw Error('Dem Bahnhofsgleis fehlt ein Haltepunkt.');
  const { distance } = marker.position;
  return { edgeId, distance };
}

export function fitsStationTrack(
  network: Network,
  edgeId: string,
  head: number,
  tail: number,
) {
  const edge = network.edges[edgeId];
  const clearanceAt = (node: string) =>
    Math.max(
      0,
      ...network.turnouts
        .filter(
          (turnout) =>
            network.switches.find((sw) => sw.id === turnout.switchId)
              ?.nodeId === node,
        )
        .map((turnout) => turnout.clearance[edgeId] ?? 0),
    );
  return (
    Math.min(head, tail) >= clearanceAt(edge.from) &&
    Math.max(head, tail) <= edge.geometry.length - clearanceAt(edge.to)
  );
}
