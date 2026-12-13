import type {
  Consist,
  GameState,
  ThroughServiceId,
  ThroughTraffic,
} from '../shared/types';
import { serviceExit, serviceEntry } from './service-portals';
import { travelOf } from './portals';
import { portalStart } from './station-routes';
import { reachesExit } from './train-goals';
import { consistLength, occupancy, routeTo } from './track';
import { fitsStationTrack } from './station-limits';
import { needsFreightTrack, stationOf } from './station-arrival';
import { sidingStop } from './through-routes';

export const OVERTAKE_WINDOW = 600;
const SIDING_MARGIN = 10;

const OVERTAKERS: ThroughServiceId[] = ['express', 'rapid', 'special'];

function serviceConsist(s: GameState, id: ThroughServiceId) {
  return s.consists.find((c) => c.id === s[id]?.consistId);
}

function pendingVisit(s: GameState, id: ThroughServiceId) {
  const e = s[id];
  if (!e) return null;
  if (!serviceConsist(s, id)?.offstage) return e.visit;
  if (!e.enabled) return null;
  const due = Math.max(e.nextDue, e.availableAt);
  return due - s.time <= OVERTAKE_WINDOW ? e.visit + 1 : null;
}

export function overtakeTarget(s: GameState, service: ThroughServiceId) {
  if (service !== 'goods') return null;
  for (const id of OVERTAKERS) {
    const visit = pendingVisit(s, id);
    if (visit !== null) return { service: id, visit };
  }
  return null;
}

export function overtakeAwaited(s: GameState, t: ThroughTraffic) {
  const id = t.awaitService;
  const e = id ? s[id] : undefined;
  if (!id || !e || e.completedVisits >= t.awaitVisit) return false;
  if (t.siding && needsFreightTrack(s, t.siding)) return false;
  return !serviceConsist(s, id)?.offstage || e.enabled;
}

export function overtaker(s: GameState, t: ThroughTraffic) {
  return t.awaitService ? serviceConsist(s, t.awaitService) : undefined;
}

function sidingFree(s: GameState, edgeId: string) {
  const sections = [
    ...s.reservations,
    ...s.preparedRoutes.map((p) => p.reservation),
  ].flatMap((r) => r.sections);
  return (
    !occupancy(s).some((o) => o.edgeId === edgeId) &&
    !sections.some((x) => x.edgeId === edgeId) &&
    s.freight?.outboundEdge !== edgeId
  );
}

export function sidingFits(s: GameState, edgeId: string, length: number) {
  const signals = s.network.signals.filter(
    (sig) => sig.kind === 'ground' && sig.position.edgeId === edgeId,
  );
  if (
    !signals.some((sig) => sig.position.direction === 1) ||
    !signals.some((sig) => sig.position.direction === -1)
  )
    return false;
  const west = sidingStop(s, edgeId, 'westbound'),
    east = sidingStop(s, edgeId, 'eastbound');
  return (
    east - west - SIDING_MARGIN >= length &&
    fitsStationTrack(s.network, edgeId, east, west)
  );
}

export function sidingConnected(
  s: GameState,
  service: ThroughServiceId,
  t: ThroughTraffic,
  edgeId: string,
) {
  const travel = travelOf(t.direction);
  const from = portalStart(serviceEntry(s.network, service, travel));
  const exit = serviceExit(s.network, service, travel).position;
  const direction = travel === 'west' ? -1 : 1;
  const distance = sidingStop(s, edgeId, t.direction);
  const approach = routeTo(s.network, from, edgeId, distance, true);
  return (
    approach?.legs.at(-1)?.direction === direction &&
    reachesExit(s.network, { edgeId, direction, distance }, exit)
  );
}

export function chooseSiding(s: GameState, c: Consist) {
  const length = consistLength(s, c);
  return (
    stationOf(s.network).freightTrackIds.find(
      (edgeId) =>
        sidingFree(s, edgeId) &&
        !needsFreightTrack(s, edgeId) &&
        sidingFits(s, edgeId, length) &&
        (!s.goods || sidingConnected(s, 'goods', s.goods, edgeId)),
    ) ?? null
  );
}

export function decideSiding(
  s: GameState,
  service: ThroughServiceId,
  t: ThroughTraffic,
  c: Consist,
) {
  const target = overtakeTarget(s, service);
  t.siding = target === null ? null : chooseSiding(s, c);
  t.awaitVisit = t.siding === null ? 0 : target!.visit;
  t.awaitService = t.siding === null ? null : target!.service;
}
