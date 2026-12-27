import { idleDemand } from './demand-traffic';
import { withinDispatchWindow } from './dispatch-due';
import { lineTrainOf } from './virtual-line';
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
import { stateLevel } from '../levels/catalog';
import { THROUGH_SERVICES } from './train-services';
import { haltsAtPlatform, sidingStop } from './through-routes';

const SIDING_MARGIN = 10;

export function overtakingRule(s: GameState, service: ThroughServiceId) {
  const level = stateLevel(s);
  const rule = level?.overtaking?.[service];
  if (
    !rule ||
    !Number.isFinite(rule.windowSeconds) ||
    rule.windowSeconds < 0 ||
    !level?.stock.through[service] ||
    haltsAtPlatform(s.network, service)
  )
    return;
  const priority = rule.priority.filter(
    (id) =>
      id !== service &&
      level.stock.through[id] &&
      s[id] &&
      !waitsFor(s, id, service),
  );
  return { windowSeconds: rule.windowSeconds, priority };
}

function waitsFor(
  s: GameState,
  id: ThroughServiceId,
  service: ThroughServiceId,
) {
  const seen = new Set([service]);
  let next: ThroughServiceId | null = id;
  while (next) {
    if (seen.has(next)) return true;
    seen.add(next);
    next = s[next]?.awaitService ?? null;
  }
  return false;
}

function serviceConsist(s: GameState, id: ThroughServiceId) {
  return s.consists.find((c) => c.id === s[id]?.consistId);
}

function canStillRun(s: GameState, t: ThroughTraffic) {
  if (lineTrainOf(s, t.consistId)?.direction === 'inbound') return true;
  if (!t.enabled || idleDemand(s, t.consistId)) return false;
  return withinDispatchWindow(s, t, Math.max(s.time, t.nextDue, t.availableAt));
}

function pendingVisit(
  s: GameState,
  id: ThroughServiceId,
  windowSeconds: number,
) {
  const e = s[id];
  if (!e) return null;
  const c = serviceConsist(s, id);
  if (!c) return null;
  if (!c.offstage) return e.visit;
  if (!canStillRun(s, e)) return null;
  const due = Math.max(e.nextDue, e.availableAt);
  return due - s.time <= windowSeconds ? e.visit + 1 : null;
}

export function overtakeTarget(s: GameState, service: ThroughServiceId) {
  const rule = overtakingRule(s, service);
  if (!rule) return null;
  for (const id of rule.priority) {
    const visit = pendingVisit(s, id, rule.windowSeconds);
    if (visit !== null) return { service: id, visit };
  }
  return null;
}

export function overtakeAwaited(s: GameState, t: ThroughTraffic) {
  const id = t.awaitService;
  const e = id ? s[id] : undefined;
  if (!id || !e || e.completedVisits >= t.awaitVisit) return false;
  if (t.siding && needsFreightTrack(s, t.siding)) return false;
  const c = serviceConsist(s, id);
  return !!c && (!c.offstage || canStillRun(s, e));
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

export function findSiding(
  s: GameState,
  service: ThroughServiceId,
  t: ThroughTraffic,
  c: Consist,
  available: (id: string) => boolean,
  previous?: string | null,
) {
  if (haltsAtPlatform(s.network, service)) return null;
  const length = consistLength(s, c);
  const tracks = stationOf(s.network).freightTrackIds;
  const candidates =
    previous && tracks.includes(previous)
      ? [previous, ...tracks.filter((id) => id !== previous)]
      : tracks;
  return (
    candidates.find(
      (id) =>
        sidingFits(s, id, length) &&
        !needsFreightTrack(s, id) &&
        sidingConnected(s, service, t, id) &&
        available(id),
    ) ?? null
  );
}

export function chooseSiding(
  s: GameState,
  c: Consist,
  service = THROUGH_SERVICES.find((id) => s[id]?.consistId === c.id),
  reachable: (edgeId: string) => boolean = () => true,
) {
  if (!service || !s[service]) return null;
  return findSiding(
    s,
    service,
    s[service],
    c,
    (id) => sidingFree(s, id) && reachable(id),
  );
}

export function decideSiding(
  s: GameState,
  service: ThroughServiceId,
  t: ThroughTraffic,
  c: Consist,
) {
  const target = overtakeTarget(s, service);
  t.siding = target && chooseSiding(s, c, service);
  t.awaitVisit = t.siding === null ? 0 : target!.visit;
  t.awaitService = t.siding === null ? null : target!.service;
}
