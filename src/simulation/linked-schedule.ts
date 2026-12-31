import { DISPATCH_INTERVAL } from './through-run';
import { FIXED_DT } from './engine-tick';
import { rotationOffset } from './linked-rotation';
import { finishTransit, sendFleet, takeFleet } from './linked-fleet';
import {
  stateLevel,
  levelData,
  stationKeys,
  type LevelData,
} from '../levels/catalog';
import type { Consist, GameState } from '../shared/types';
import type { Passage } from '../shared/linked-types';
import { regularRun } from './operating-runs';
import { routeJob, routeKey } from './network-schedule';
import { jobRoute, serviceRoute } from './line-plan';
import { dayOf, timeOfDay } from './service-day';

import type { LineId, Route } from '../levels/network/timetable';

export function sharedRoute(
  level: LevelData,
  remote: LevelData,
  service: LineId,
  route: Route,
) {
  const local = route.calls.indexOf(level.id);
  const next = route.calls.indexOf(remote.id);
  if (local < 0 || next < 0 || Math.abs(next - local) !== 1 || route.variable)
    return false;
  const job = routeJob(remote, service, route);
  if (!job) return false;
  const other = jobRoute(remote, job);
  return (
    other &&
    'interval' in other &&
    !!other.demand === !!route.demand &&
    other.first === route.first &&
    other.interval === route.interval
  );
}

export function throughCategories(level: LevelData, remote: LevelData) {
  const categories = level.duties.flatMap((job) => {
    if (job.kind === 'manual') return [];
    const route = jobRoute(level, job);
    if (
      !route ||
      !('interval' in route) ||
      !sharedRoute(level, remote, job.service, route)
    )
      return [];
    return [level.stock.lines[job.service]!.category];
  });
  return [...new Set(categories)];
}

function dispatchDay(
  s: GameState,
  id: string,
  nextDue: number,
  route: Route,
  outbound: boolean,
) {
  const nextDay = dayOf(nextDue);
  const first =
    route.first === null
      ? null
      : route.first + rotationOffset(s, id, route.interval);
  return outbound && timeOfDay(nextDue) === first ? nextDay - 1 : nextDay;
}

export function demandKey(
  service: LineId,
  route: Route,
  visit: number,
  number: number,
) {
  return JSON.stringify([service, routeKey(route), 'demand', visit, number]);
}

function extension(
  s: GameState,
  c: Consist,
  portal: string,
  outbound: boolean,
) {
  const link = s.linked?.valley;
  if (
    link &&
    link.lines.includes(portal) &&
    link.consistId === c.id &&
    link.number === c.train?.number &&
    (link.direction === 'outbound') === outbound
  )
    return link;
}

function connection(
  s: GameState,
  c: Consist,
  portal: string,
  outbound = false,
) {
  return (
    extension(s, c, portal, outbound)?.train.id ??
    sharedKey(s, c, portal, outbound)
  );
}
function sharedKey(
  s: GameState,
  c: Consist,
  portal: string,
  outbound: boolean,
) {
  const level = stateLevel(s);
  const partner = s.linked?.partner;
  if (!level || !partner || !c.train) return;
  const link = level.links.connections.find((x) => x.line.id === portal);
  if (link?.neighbour !== partner) return;
  if (s.linked?.forestRun?.consist === c.id)
    return JSON.stringify(['Waldbahn', dayOf(s.time), c.train.number]);
  const remote = stationKeys.find((id) => id === partner);
  const run = regularRun(s, c.id);
  if (!remote || !run) return;
  const route = serviceRoute(level, run.service, c.id);
  if (!route || !sharedRoute(level, levelData(remote), run.service, route))
    return;
  if (route.demand) {
    const visit = run.visit + (run.kind === 'dispatch' && !outbound ? 1 : 0);
    return demandKey(run.service, route, visit, c.train.number);
  }
  const day =
    run.kind === 'slot'
      ? dayOf(run.run.slot)
      : dispatchDay(s, c.id, run.run.nextDue, route, outbound);
  return fixedKey(run.service, route, day, c.train);
}
export function fixedKey(
  service: LineId,
  route: Route,
  day: number,
  train: NonNullable<Consist['train']>,
) {
  return JSON.stringify([
    service,
    routeKey(route),
    day,
    train.category,
    train.number,
  ]);
}

export function rollingPassage(s: GameState, c: Consist, lineId: string) {
  return !!s.linked?.plans?.[c.id] && !!connection(s, c, lineId, true);
}

export function recordPassage(
  s: GameState,
  consistId: string,
  portal: string,
  speed = 0,
) {
  if (!s.linked?.plans?.[consistId]) return;
  const c = s.consists.find((c) => c.id === consistId)!;
  const key = connection(s, c, portal, true);
  if (!key) {
    finishTransit(s, c);
    const origin = s.linked.counterOrigin;
    if (origin && s.counterPassenger?.consistId === c.id) {
      const p = sendFleet(s, c, s.levelId + ':reserve:' + origin);
      (s.linked.pending ??= []).push({ ...p, returnFor: origin });
      delete s.linked.counterOrigin;
    }
    return;
  }
  const id = s.levelId + ':' + key;
  const run = regularRun(s, c.id);
  if (run?.kind === 'slot' && run.run.counter)
    (s.linked.awaiting ??= {})[id] = c.id;
  const to = extension(s, c, portal, true)?.partner ?? s.linked.partner;
  const pending = (s.linked.pending ??= []);
  if (!pending.some((p) => p.id === id))
    pending.push({ ...sendFleet(s, c, id), speed, to });
}

export function receivePassages(s: GameState, passages: readonly Passage[]) {
  const link = s.linked;
  if (!link || (!passages.length && !link.awaiting)) return;
  const receipts = (link.receipts ??= {});
  const inbox = (link.inbox ??= {});
  for (const p of passages) {
    if (p.station === s.levelId) receipts[p.id] = p.at;
    else if (p.to === s.levelId && receipts[p.id] === undefined)
      inbox[p.id] ??= structuredClone(p);
  }
  if (link.awaiting)
    for (const p of Object.values(inbox)) {
      if (!p.returnFor || s.time < p.at) continue;
      const id = link.awaiting[p.returnFor];
      const c = s.consists.find((c) => c.id === id);
      if (!c?.offstage || c.vehicleIds.length) continue;
      takeFleet(s, c, p, c.offstage);
      delete c.train;
      delete link.awaiting[p.returnFor];
    }
  link.pending = link.pending?.filter((p) => receipts[p.id] === undefined);
}

function incoming(s: GameState, c: Consist, portal: string) {
  if (!s.linked?.plans?.[c.id]) return;
  const key = connection(s, c, portal);
  if (key)
    return (
      (extension(s, c, portal, false)?.partner ?? s.linked.partner) + ':' + key
    );
}

export function receivedPassage(s: GameState, c: Consist, portal: string) {
  const id = incoming(s, c, portal);
  return !!id && s.linked?.receipts?.[id] !== undefined;
}

export function waitsForPassage(s: GameState, c: Consist, portal: string) {
  const id = incoming(s, c, portal);
  if (!id) return false;
  const p = s.linked!.inbox?.[id];
  return s.linked!.receipts?.[id] === undefined && (!p || s.time < p.at);
}

export function takePassage(s: GameState, c: Consist, portal: string) {
  const id = incoming(s, c, portal);
  if (!id) return false;
  const p = s.linked!.inbox?.[id];
  if (p) takeFleet(s, c, p, portal);
  return {
    speed:
      p && s.time - p.at <= DISPATCH_INTERVAL + FIXED_DT + 1e-6
        ? (p.speed ?? 0)
        : 0,
  };
}
