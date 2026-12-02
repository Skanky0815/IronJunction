import type {
  Consist,
  GameState,
  ThroughServiceId,
  ThroughTraffic,
} from '../shared/types';
import { consistLength, occupancy } from './track';
import { OVERTAKING_TRACKS, sidingStop } from './through-routes';

export const OVERTAKE_WINDOW = 600;
const SIDING_MARGIN = 10;

function expressConsist(s: GameState) {
  return s.consists.find((c) => c.id === s.express?.consistId);
}

export function overtakeTarget(s: GameState, service: ThroughServiceId) {
  const e = s.express;
  if (service !== 'goods' || !e) return null;
  if (!expressConsist(s)?.offstage) return e.visit;
  if (!e.enabled) return null;
  const due = Math.max(e.nextDue, e.availableAt);
  return due - s.time <= OVERTAKE_WINDOW ? e.visit + 1 : null;
}

export function overtakeAwaited(s: GameState, t: ThroughTraffic) {
  const e = s.express;
  if (!e || e.completedVisits >= t.awaitVisit) return false;
  return !expressConsist(s)?.offstage || e.enabled;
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
  const west = sidingStop(s, edgeId, 'westbound'),
    east = sidingStop(s, edgeId, 'eastbound');
  return east - west - SIDING_MARGIN >= length;
}

export function chooseSiding(s: GameState, c: Consist) {
  const length = consistLength(s, c);
  return (
    OVERTAKING_TRACKS.find(
      (edgeId) => sidingFree(s, edgeId) && sidingFits(s, edgeId, length),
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
  t.awaitVisit = t.siding === null ? 0 : target!;
}
