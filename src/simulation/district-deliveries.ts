import { receivingLength, routesTo } from '../levels/regions/routes';
import type {
  DistrictFreight,
  DistrictWagon,
} from '../shared/district-freight';
import type {
  RegionDefinition,
  Distribution,
} from '../levels/regions/definition';
import { defaultRegion } from '../levels/regions';

import { locomotiveClasses } from './locomotive-classes';
import { wagonClasses } from './wagon-classes';
import { COUPLER_GAP } from './track';
import { freightSeconds } from './district-formation';

type Load = { wagon: DistrictWagon; to: string; estimate: boolean };
type Group = { path: string[]; loads: Load[] };
export type Delivery = Group & {
  calls: { station: string; time: number; departure: number }[];
  seconds: number;
};

export function transferEngine(r = defaultRegion()) {
  return locomotiveClasses.find(
    (c) => c.key === r.distribution.transferEngine,
  )!;
}

function readyTimes(
  plan: DistrictFreight,
  { collectionWindow, wait }: Distribution,
) {
  const arrivals = plan.trains.map((t) => t.calls.at(-1)!.time);
  const ordered = [...arrivals].sort((a, b) => a - b);
  const release = new Map<number, number>();
  for (let i = 0; i < ordered.length;) {
    const first = i;
    while (
      i < ordered.length &&
      ordered[i] <= ordered[first] + collectionWindow
    )
      i++;
    for (let j = first; j < i; j++)
      release.set(ordered[j], ordered[i - 1] + wait);
  }
  return arrivals.map((t) => release.get(t)!);
}

function batches(plan: DistrictFreight, forecast: boolean, d: Distribution) {
  const times = readyTimes(plan, d);
  const batches = new Map<number, Load[]>();
  for (const [i, t] of plan.trains.entries()) {
    for (const wagon of t.wagons) {
      const estimate = t.arrived === undefined && forecast;
      const to = estimate ? wagon.forecast : wagon.destination;
      if (!to || !d.paths[to]) continue;
      const ready = Math.max(times[i], wagon.ready ?? 0);
      const items = batches.get(ready) ?? [];
      items.push({ wagon, to, estimate });
      batches.set(ready, items);
    }
  }
  return [...batches].sort(([a], [b]) => a - b);
}

type PlannedLoad = { to: string; wagon: { length: number } };

export function receivingLimit(
  r: RegionDefinition,
  path: string[],
  loads: PlannedLoad[],
  trainLength: number,
) {
  let length = trainLength;
  for (const id of path) {
    const limit = receivingLength(r, id);
    if (length > limit)
      return r.places[id].name + ' kann höchstens ' + limit + ' m aufnehmen.';
    for (const load of loads)
      if (load.to === id) length -= load.wagon.length + COUPLER_GAP;
  }
  return null;
}

export function plannedLimit(
  r: RegionDefinition,
  path: string[],
  loads: PlannedLoad[],
) {
  if (loads.length > r.distribution.maxWagons)
    return 'Höchstens ' + r.distribution.maxWagons + ' Güterwagen je Übergabe.';
  const pwg = wagonClasses.find((c) => c.key === 'pwg')!;
  const base = transferEngine(r).length + COUPLER_GAP + pwg.length;
  const length = loads.reduce((n, l) => n + l.wagon.length + COUPLER_GAP, base);
  return receivingLimit(r, path, loads, length);
}

function fits(group: Group, load: Load, r: RegionDefinition) {
  return plannedLimit(r, group.path, [...group.loads, load]) === null;
}

function preferredPath(
  d: Distribution,
  id: string,
  targets: Set<string>,
  preferred?: string,
) {
  const choices = routesTo(d, id);
  const score = (path: string[]) =>
    path.reduce(
      (sum, p) => sum + (p === preferred ? 2 : targets.has(p) ? 1 : 0),
      0,
    );
  return choices.sort((a, b) => score(b) - score(a))[0];
}
function groups(loads: Load[], r: RegionDefinition, preferred?: string) {
  const d = r.distribution;
  const result: Group[] = [];
  const targets = new Set(loads.map((l) => l.to));
  const path = (l: Load) =>
    l.wagon.transfer?.path ?? preferredPath(d, l.to, targets, preferred);
  for (const load of loads.sort((a, b) => path(b).length - path(a).length)) {
    const route = path(load);
    const group = result.find(
      (g) =>
        g.path[0] === route[0] && g.path.includes(load.to) && fits(g, load, r),
    );
    if (group) group.loads.push(load);
    else {
      const fresh = { path: route, loads: [] as Load[] };
      if (!fits(fresh, load, r))
        throw Error('Kein ausreichend langes Empfangsgleis in ' + load.to);
      fresh.loads.push(load);
      result.push(fresh);
    }
  }
  return result;
}

function schedule(g: Group, start: number, r: RegionDefinition): Delivery {
  const { hub, transferSpeed, wait } = r.distribution;
  const calls = [{ station: hub, time: start, departure: start }];
  let seconds = 0;
  for (const [i, id] of g.path.entries()) {
    const prev = calls[i];
    const travel = freightSeconds(prev.station, id, transferSpeed, r);
    seconds += travel;
    const time = prev.departure + travel;
    const stop = i < g.path.length - 1 && g.loads.some((l) => l.to === id);
    calls.push({
      station: id,
      time,
      departure: time + (stop ? wait : 0),
    });
  }
  return { ...g, calls, seconds };
}

export function deliveryRuns(
  plan: DistrictFreight,
  forecast = false,
  r = defaultRegion(),
  preferred?: string,
) {
  const runs: Delivery[] = [];
  const next = new Map<string, number>();
  for (const [at, loads] of batches(plan, forecast, r.distribution)) {
    for (const group of groups(loads, r, preferred)) {
      const first = group.path[0];
      const start = Math.max(at, next.get(first) ?? 0);
      next.set(first, start + r.distribution.headway);
      runs.push(schedule(group, start, r));
    }
  }
  return runs;
}

export function scheduleDeliveries(
  plan: DistrictFreight,
  r = defaultRegion(),
  stop?: string,
  prefer = false,
) {
  for (const run of deliveryRuns(plan, false, r, prefer ? stop : undefined)) {
    for (const { wagon, to } of run.loads) {
      if (wagon.transfer || wagon.delivered !== undefined || wagon.vehicleId)
        continue;
      if (stop && run.path[0] === stop)
        wagon.transfer = { path: run.path, release: run.calls[0].departure };
      wagon.due = run.calls.find((c) => c.station === to)!.time;
    }
  }
}
