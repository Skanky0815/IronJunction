import { currentEntry, LATE_THRESHOLD } from './timetable';
import { pathRestrictions, consistVmax } from './speed-profile';
import type {
  Consist,
  GameState,
  Network,
  StopMarker,
  TrackPosition,
  ThroughServiceId,
} from '../shared/types';
import { consistLength, locate, routeTo } from './track';
import {
  fitsStationTrack,
  stationOf,
  stationStopAhead,
  stationTrackFree,
} from './station-arrival';
import { serviceEntry, serviceExit } from './service-portals';
import { travelOf } from './portals';
import { portalStart } from './station-routes';
import { stopBoard } from './stop-markers';

type Direction = 'eastbound' | 'westbound';
type Service = 'passenger' | ThroughServiceId;

export function platformTracks(n: Network, direction: 1 | -1) {
  return stationOf(n).trackIds.filter(
    (id) => stopBoard(n, id, direction, ['stop'])?.platform,
  );
}

export function markerFits(s: GameState, c: Consist, at: TrackPosition) {
  const tail = at.distance - at.direction * consistLength(s, c);
  return fitsStationTrack(s.network, at.edgeId, at.distance, tail);
}

export function reachesExit(
  n: Network,
  at: TrackPosition,
  exit: TrackPosition,
) {
  return (
    routeTo(n, at, exit.edgeId, exit.distance, 'all')?.legs.at(-1)
      ?.direction === exit.direction
  );
}

export function throughPlatform(
  s: GameState,
  c: Consist,
  service: ThroughServiceId,
) {
  const t = s[service]!;
  const front = locate(s.network, c.path, c.head);
  const marker = stopBoard(s.network, front.edgeId, front.direction, ['stop']);
  if (
    !c.offstage &&
    marker?.platform &&
    ['arriving', 'boarding', 'departing'].includes(t.phase)
  )
    return marker;
  return availablePlatform(s, c, service, t.direction);
}

const paths = new WeakMap<Network, Map<string, StopMarker[]>>();

function pathKey(n: Network, from: TrackPosition, exit: TrackPosition) {
  const hands = n.switches.filter((sw) => sw.hand).map((sw) => sw.active);
  return JSON.stringify([
    from.edgeId,
    from.direction,
    exit.edgeId,
    exit.direction,
    ...hands,
  ]);
}

export function reachablePlatforms(
  n: Network,
  from: TrackPosition,
  exit: TrackPosition,
) {
  let cache = paths.get(n);
  if (!cache) paths.set(n, (cache = new Map()));
  const key = pathKey(n, from, exit);
  const cached = cache.get(key);
  if (cached) return cached;
  const markers = stationOf(n).trackIds.flatMap((edgeId) => {
    if (!n.stopMarkers.some((m) => m.platform && m.position.edgeId === edgeId))
      return [];
    const direction =
      from.edgeId === edgeId
        ? from.direction
        : routeTo(n, from, edgeId, 0, true)?.legs.at(-1)?.direction;
    if (!direction) return [];
    const marker = stopBoard(n, edgeId, direction, ['stop']);
    return marker?.platform && reachesExit(n, marker.position, exit)
      ? [marker]
      : [];
  });
  cache.set(key, markers);
  return markers;
}

function platformOptions(
  s: GameState,
  c: Consist,
  service: Service,
  d: Direction,
) {
  const n = s.network,
    travel = travelOf(d);
  const from = c.offstage
    ? portalStart(serviceEntry(n, service, travel))
    : locate(n, c.path, c.head);
  const exit = serviceExit(n, service, travel).position;
  return reachablePlatforms(n, from, exit).filter(
    ({ position: at }) =>
      (from.edgeId !== at.edgeId ||
        (at.distance - from.distance) * at.direction >= -0.1) &&
      markerFits(s, c, at),
  );
}

function entryCost(
  s: GameState,
  c: Consist,
  from: TrackPosition,
  marker: StopMarker,
) {
  const { edgeId, distance } = marker.position;
  const route = routeTo(s.network, from, edgeId, distance, true);
  if (!route) return Infinity;
  const speed = consistVmax(s, c, 'train').limit;
  let seconds = route.distance / speed;
  for (const r of pathRestrictions(s.network, route.legs)) {
    if (r.reason === 'abzweigende Weiche' && r.limit < speed)
      seconds +=
        (r.to - r.from + consistLength(s, c)) * (1 / r.limit - 1 / speed);
  }
  return seconds;
}

function quickEntry(
  s: GameState,
  c: Consist,
  d: Direction,
  free: StopMarker[],
  preferred: StopMarker,
) {
  if (
    s.interlockingMode !== 'automatic' ||
    !s.linked?.plans?.[c.id] ||
    !c.vehicleIds.length ||
    free.length < 2 ||
    s.preparedRoutes.length
  )
    return preferred;
  const planned = currentEntry(s, 'passenger', c)?.plannedArrival;
  if (planned == null || s.time - planned <= LATE_THRESHOLD) return preferred;
  const from = c.offstage
    ? portalStart(serviceEntry(s.network, 'passenger', travelOf(d)))
    : locate(s.network, c.path, c.head);
  const cost = (m: StopMarker) => entryCost(s, c, from, m);
  return free.reduce((best, m) => (cost(m) < cost(best) ? m : best), preferred);
}

function committedPlatform(s: GameState, c: Consist, options: StopMarker[]) {
  const own = options.find(
    (m) => m.position.edgeId === c.journey?.edgeId && c.target !== null,
  );
  if (own) return own;
  if (s.preparedRoutes.length) {
    const prepared = stationStopAhead(s, c, stationOf(s.network));
    if (
      prepared &&
      options.includes(prepared) &&
      stationTrackFree(s, c, prepared.position.edgeId, true)
    )
      return prepared;
  }
}

export function availablePlatform(
  s: GameState,
  c: Consist,
  service: Service,
  d: Direction,
  avoid?: string,
): StopMarker | undefined {
  const options = platformOptions(s, c, service, d);
  const fixed = committedPlatform(s, c, options);
  if (fixed) return fixed;
  const ids = platformTracks(s.network, d === 'eastbound' ? 1 : -1);
  const preferred =
    service !== 'passenger' || d === 'westbound' ? ids[1] : ids[0];
  const free = options.filter(
    (m) =>
      m.position.edgeId !== avoid && stationTrackFree(s, c, m.position.edgeId),
  );
  const chosen = free.find((m) => m.position.edgeId === preferred) ?? free[0];
  return chosen && service === 'passenger'
    ? quickEntry(s, c, d, free, chosen)
    : chosen;
}
