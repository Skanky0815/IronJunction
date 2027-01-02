import { returnNumber } from './district-duty';
import type { DistrictCall, DistrictTrain } from '../shared/district-freight';
import { operatingRegion } from '../levels/regions';
import { passengerPlan } from './passenger-plan';
import { activeRoute } from './district-plan';
import { levelData, stationLevels } from '../levels/catalog';
import { NEIGHBOURS } from '../levels/network/rail-network';
import {
  harbourTimetable,
  regionalExpressSeconds,
  type Route,
  type LineId,
} from '../levels/network/timetable';
import { connectionForService } from '../levels/network/connections';
import { lineRun } from './line-run';
import { jobRoute } from './line-plan';
import {
  plannedVisit,
  planningTrain,
  routeJob,
  routeKey,
} from './network-schedule';
import { dailyPattern, linkedCall } from './run-plan';
import { DAY, dayOf } from './service-day';
import type { GameState } from '../shared/types';

function dwellAt(
  route: Route,
  service: LineId,
  index: number,
  forward: boolean,
) {
  const level = levelData(route.calls[index]);
  if (forward && route.connection?.station === level.id)
    return route.connection.dwell;
  const job = routeJob(level, service, route);
  if (!job || job.kind === 'manual')
    throw Error('Fehlender Linienhalt in ' + level.station.name);
  if (job.kind === 'dispatch') return level.stock.lines[service]!.dwell ?? 0;
  if (job.kind === 'exchange') {
    const first =
      level.timing!.directions?.[service] ?? level.timing!.direction;
    return job.yard.dwell[
      (job.yard.dropDirection === first) === forward ? 0 : 1
    ];
  }
  return job.dwell;
}
export function sectionTimes(route: Route) {
  const sections = route.sections;
  if (
    !sections ||
    sections.length !== route.calls.length + 1 ||
    sections.some((t) => !Number.isFinite(t) || t <= 0)
  )
    throw Error('Ungültige Fahrzeit im Netzfahrplan.');
  return sections;
}
export function regionalExpressPlan(route: Route, forward: boolean) {
  const { west, east } = regionalExpressSeconds;
  const sections = forward ? west : [...east].reverse();
  return { ...route, sections };
}

export function timedPlan(
  s: GameState,
  route: Route,
  service: LineId,
  forward: boolean,
) {
  if (
    s.linked?.regional &&
    !s.linked.forestRun &&
    service === 'express' &&
    routeKey(route) === routeKey(harbourTimetable.express)
  )
    return regionalExpressPlan(route, forward);
  return route;
}

export function networkCalls(
  route: Route,
  service: LineId,
  forward: boolean,
  slot: number,
) {
  const sections = sectionTimes(route);
  const stations = [route.origin, ...route.calls, route.destination];
  let time = slot;
  return stations.map((_, i) => {
    const index = forward ? i : stations.length - 1 - i;
    const id = stations[index];
    const due = time;
    if (i) time += sections[forward ? i - 1 : sections.length - i];
    const arrival = i ? time : null;
    if (i && i < stations.length - 1)
      time += dwellAt(route, service, index - 1, forward);
    return {
      id,
      name: NEIGHBOURS[id].name,
      due,
      arrival,
      departure: i === stations.length - 1 ? null : time,
    };
  });
}

type Calls = ReturnType<typeof networkCalls>;
function point(
  id: Route['origin'],
  due: number,
  arrival: number | null,
  departure: number | null,
) {
  return { id, name: NEIGHBOURS[id].name, due, arrival, departure };
}
function calculatedCalls(
  s: GameState,
  route: Route,
  service: LineId,
  forward: boolean,
  slot: number,
) {
  const ref = route.reference ?? route.calls[0];
  const ids = forward ? [...route.calls] : [...route.calls].reverse();
  const last = route.calls.at(-1)!;
  const terminal = routeJob(levelData(last), service, route)?.kind === 'turn';
  if (terminal && !forward) ids.shift();
  const visits = ids.map((id) => plannedVisit(s, route, service, forward, id));
  const before = visits.slice(0, Math.max(0, ids.indexOf(ref)));
  let due = slot - before.reduce((t, v) => t + v.travel + v.dwell, 0);
  const origin = forward ? route.origin : terminal ? last : route.destination;
  const calls = [point(origin, due, null, due)];
  for (const { id, travel, dwell } of visits) {
    const call = linkedCall(true, due, travel, dwell);
    calls.push(point(id, due, call.arrival, call.departure));
    due = call.departure;
  }
  if (terminal && forward) calls.at(-1)!.departure = null;
  else
    calls.push(finalCall(s, route, service, forward, ids.at(-1) ?? last, due));
  return calls;
}
function row(
  calls: Calls,
  slot: number,
  number: number | string,
  category: string,
) {
  return {
    slot,
    number,
    category,
    calls,
    route: calls.map((c) => c.name).join(' → '),
  };
}
type Level = ReturnType<typeof levelData>;
type Job = Level['duties'][number];
function dailyTrains(
  s: GameState,
  level: Level,
  job: Exclude<Job, { kind: 'manual' }>,
  route: Route,
) {
  const service = job.service;
  return dailyPattern(level, job, route, s.time).map(
    ({ slot, forward, number, category }) => {
      const plan = timedPlan(s, route, service, forward);
      const calls = plan.sections
        ? networkCalls(plan, service, forward, slot)
        : calculatedCalls(s, route, service, forward, slot);
      return row(calls, slot, number, category);
    },
  );
}
function manualRow(
  s: GameState,
  level: Level,
  job: Extract<Job, { kind: 'manual' }>,
) {
  const route = level.timetable.manual!;
  const start = dayOf(s.time) * DAY;
  const arrival = start + route.arrival,
    departure = start + route.departure;
  return [
    row(
      [
        point(route.origin, arrival, null, null),
        point(level.id, arrival, arrival, null),
      ],
      arrival,
      job.guide.inbound,
      '',
    ),
    row(
      [
        point(level.id, departure, null, departure),
        point(route.destination, departure, null, null),
      ],
      departure,
      job.guide.outbound,
      '',
    ),
  ];
}
export function networkTrains(s: GameState) {
  if (s.region) return regionTrains(s);
  if (s.linked?.freightRun)
    return passengerPlan(s.time, operatingRegion(s))
      .flatMap((d) => d.runs.map((r) => r.path))
      .sort((a, b) => a.slot - b.slot);
  const rows: ReturnType<typeof row>[] = [];
  const seen = new Set<string>();
  for (const level of stationLevels)
    for (const job of level.duties) {
      if (job.kind === 'manual') {
        rows.push(...manualRow(s, level, job));
        continue;
      }
      const route = jobRoute(level, job);
      if (!route || !('interval' in route) || route.variable || route.demand)
        continue;
      const key = job.service + routeKey(route);
      if (seen.has(key) || level.id !== (route.reference ?? route.calls[0]))
        continue;
      seen.add(key);
      const runs = dailyTrains(s, level, job, activeRoute(s, route));
      if (job.kind === 'dispatch' && job.service === 'passenger')
        runs.push(...counterRows(s, level, route));
      rows.push(...runs);
    }
  return rows.sort((a, b) => a.calls[0].due - b.calls[0].due);
}
function exitDistance(route: Route, service: LineId, forward: boolean) {
  const last = levelData(forward ? route.calls.at(-1)! : route.calls[0]);
  const neighbour = forward ? route.destination : route.origin;
  const exit = connectionForService(
    last.links,
    { neighbour },
    'outbound',
    service,
  );
  if (!exit) throw Error('Fehlende Ausfahrt in ' + last.station.name);
  return exit.segment.meters;
}
function finalCall(
  s: GameState,
  route: Route,
  service: LineId,
  forward: boolean,
  last: Level['id'],
  due: number,
) {
  const { draft, train } = planningTrain(s, route, service, last);
  const seconds = lineRun(
    draft,
    train,
    exitDistance(route, service, forward),
    true,
  ).seconds;
  return point(
    forward ? route.destination : route.origin,
    due,
    due + seconds,
    null,
  );
}

function counterRows(s: GameState, level: Level, route: Route) {
  const start = dayOf(s.time) * DAY;
  return (level.counter?.services ?? []).map(({ at, number }) => {
    const slot = start + at;
    return row(
      calculatedCalls(s, route, 'passenger', false, slot),
      slot,
      number,
      level.stock.lines.passenger!.category,
    );
  });
}

function regionTrains(s: GameState) {
  const travel = s.region!.fixed
    ? passengerPlan(s.time, operatingRegion(s)).flatMap((d) =>
        d.runs.map((r) => r.path),
      )
    : [];
  const freight = (s.region!.district?.trains ?? []).flatMap((t) => {
    const rows = [freightRow(t.calls, t.number, t.engine)];
    const back = returnCalls(t);
    if (back) rows.push(freightRow(back, returnNumber(s, t), t.engine));
    return rows;
  });
  return [...travel, ...freight].sort((a, b) => a.slot - b.slot);
}

function returnCalls(t: DistrictTrain) {
  const visit = t.visit;
  if (visit?.departure === undefined) return;
  const last = t.calls.at(-1)!;
  const start = { ...last, time: visit.departure };
  const calls =
    visit.onward ??
    t.calls
      .slice(0, -1)
      .reverse()
      .map((c) => ({
        ...c,
        time: start.time + last.time - c.time,
      }));
  return [start, ...calls];
}

function freightRow(path: DistrictCall[], number: number, engine: string) {
  const calls = path.map((c, i) => ({
    id: c.station,
    name: c.name,
    due: path[i - 1]?.time ?? c.time,
    arrival: i ? c.time : null,
    departure: i === path.length - 1 ? null : c.time,
  }));
  return {
    calls,
    slot: calls[0].due,
    number,
    category: 'Dg',
    engine,
    route: calls.map((c) => c.name).join(' → '),
  };
}
