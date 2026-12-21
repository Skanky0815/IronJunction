import { parked } from './level-kit';
import { stockFleet } from './station-stock';
import { passengerStock } from './world-fleet';
import { serviceEngine, lineFor } from './train-services';
import { addServiceFleet, scheduledConsist } from './service-stock';
import { jobRoute } from './line-plan';
import { callTiming, plannedSection } from './run-plan';
import { levelData, stateLevel } from '../levels/catalog';
import type { StationKey } from '../shared/district';
import type { GameState, Consist } from '../shared/types';
import { connectionForService } from '../levels/network/connections';
import {
  adjacentStops,
  type LineId,
  type Route,
} from '../levels/network/timetable';
import { routeFor } from './district-plan';
import { opposite } from './service-portals';

type Level = ReturnType<typeof levelData>;
type Job = Level['duties'][number];

export function routeKey(route: Route) {
  return JSON.stringify([
    route.origin,
    route.calls,
    route.destination,
    route.numberBase,
  ]);
}
function matchesRoute(
  level: ReturnType<typeof levelData>,
  job: Job,
  route: Route,
) {
  const local = jobRoute(level, job);
  return local && 'interval' in local && routeKey(local) === routeKey(route);
}
export function routeJob(
  level: ReturnType<typeof levelData>,
  service: LineId,
  route: Route,
) {
  return level.duties.find(
    (d) =>
      d.kind !== 'manual' &&
      d.service === service &&
      matchesRoute(level, d, route),
  );
}
export function visitTiming(
  s: GameState,
  c: Consist,
  service: LineId,
  route: Route,
  id: StationKey,
  forward: boolean,
) {
  const level = levelData(id);
  const { previous, next } = adjacentStops(route, id);
  const entry = connectionForService(
    level.links,
    { neighbour: forward ? previous : next },
    'inbound',
    service,
  );
  const job = routeJob(level, service, route);
  if (!entry || !job)
    throw Error('Fehlender Anschluss im Netzfahrplan: ' + id + ' · ' + service);
  const travel = plannedSection(s, c, level, service, entry, route);
  const times = callTiming(
    level,
    service,
    opposite(entry.side),
    job?.kind === 'stop' ? job.line?.id : undefined,
  );
  return { travel: travel + times.runIn, dwell: times.dwell };
}
export function visitSeconds(...args: Parameters<typeof visitTiming>) {
  const { travel, dwell } = visitTiming(...args);
  return travel + dwell;
}

export function networkAnchor(
  s: GameState,
  c: Consist,
  service: LineId,
  forward: boolean,
  slot: number,
  dwell: number,
) {
  const route = routeFor(s, service, c.id);
  const index = route.calls.indexOf(stateLevel(s)!.id);
  const ref = route.reference ? route.calls.indexOf(route.reference) : 0;
  if (ref < 0) throw Error('Ungültiger Fahrplanbezug');
  if (index === ref) return { inbound: true, at: slot };
  const before = index < ref;
  const calls = before
    ? route.calls.slice(index + 1, forward ? ref : ref + 1)
    : route.calls.slice(forward ? ref : ref + 1, index);
  const offset = calls.reduce((sum, id) => {
    const v = plannedVisit(s, route, service, forward, id);
    return sum + v.travel + v.dwell;
  }, 0);
  const inbound = forward !== before;
  return { inbound, at: inbound ? slot + offset : slot - offset - dwell };
}

export function planningTrain(
  s: GameState,
  route: Route,
  service: LineId,
  ref: Level['id'],
  level = levelData(ref),
) {
  const job = routeJob(level, service, route);
  if (!job || job.kind === 'manual')
    throw Error('Fehlender Halt in ' + level.station.name);
  const draft: GameState = { ...s, levelId: ref, vehicles: {}, consists: [] };
  const id = formationId(job);
  const edge = level.links.connections[0].edge;
  const formation = level.stock.trains.find((t) => t.id === id);
  if (formation) {
    draft.vehicles = stockFleet(level.stock);
    const train = parked(
      formation.id,
      formation.units.map((u) => u.id),
      edge,
      0,
      'Bereit',
    );
    return { ref, draft, train };
  }
  if (service === 'passenger' && !id) return passengerDraft(draft, edge);
  if (id || service === 'passenger')
    throw Error('Fehlender Fahrzeugplan für ' + service);
  return { ref, draft, train: scheduledConsist(draft, service, edge) };
}

function passengerDraft(draft: GameState, edge: string) {
  const line = lineFor(draft, 'passenger');
  const ids = addServiceFleet(
    draft,
    serviceEngine(draft, line),
    passengerStock(draft),
  );
  return { draft, train: parked(line.consistId, ids, edge, 0, 'Bereit') };
}
function formationId(job: Job) {
  if (job.kind === 'turn') return job.consist;
  if (job.kind === 'stop') return job.line?.consist;
}
export function plannedVisit(
  s: GameState,
  route: Route,
  service: LineId,
  forward: boolean,
  id: Level['id'],
) {
  const { draft, train } = planningTrain(s, route, service, id);
  return { id, ...visitTiming(draft, train, service, route, id, forward) };
}
