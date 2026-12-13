import { arrivalMarker, fitsStationTrack } from './station-limits';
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
import { lineTrainOf } from './virtual-line';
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
    if (marker) {
      const { edgeId, distance, direction } = marker.position;
      if (
        fitsStationTrack(
          s.network,
          edgeId,
          distance,
          distance - direction * consistLength(s, c),
        )
      )
        return marker;
      return;
    }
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
  if (
    route &&
    s.network.stations?.some((st) => st.trackIds.includes(route.edgeId))
  )
    return;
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
  const board = s.network.stopMarkers
    .filter((m) => m.kind === 'stop' && m.position.edgeId === edgeId)
    .find(
      (m) =>
        routeTo(s.network, front, edgeId, m.position.distance, true)?.legs.at(
          -1,
        )?.direction === m.position.direction,
    );
  const marker = board && arrivalMarker(s.network, board, consistLength(s, c));
  if (!marker) return null;
  const route = routeTo(
    s.network,
    front,
    edgeId,
    marker.position.distance,
    true,
  );
  return route && route.legs.at(-1)?.direction === marker.position.direction
    ? { marker, distance: route.distance }
    : null;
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

export function needsFreightTrack(s: GameState, edgeId: string) {
  const f = s.freight;
  if (s.interlockingMode !== 'automatic' || f?.phase !== 'scheduled')
    return false;
  if (lineTrainOf(s, f.consistId)?.direction !== 'inbound') return false;
  const station = stationOf(s.network, f.stationId);
  const c = s.consists.find((x) => x.id === f.consistId);
  if (!c || !station.freightTrackIds.includes(edgeId)) return false;
  const others = station.freightTrackIds.filter((id) => id !== edgeId);
  return (
    !!arrivalCandidate(s, c, edgeId) && !stationArrival(s, c, station, others)
  );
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

export { fitsStationTrack } from './station-limits';
