import type {
  DistrictFreight,
  DistrictTrain,
} from '../shared/district-freight';
import type { RegionalFreight } from '../shared/regional-freight';
import { defaultRegion } from '../levels/regions';
import type { RegionDefinition } from '../levels/regions/definition';
import { distance, location } from '../levels/regions/network';

import {
  deliveryRuns,
  transferEngine,
  type Delivery,
} from './district-deliveries';
import { relayPaths, relaySeconds } from './branch-transfer';
import { locomotiveClass, locomotiveClasses } from './locomotive-classes';
import { BRAKE_TEST, TURNAROUND } from './line-engine';
import { MAINTENANCE, tractionUse } from './maintenance';
import { SERVICE_DURATION } from './service';
import { dayOf } from './service-day';

type Trip = {
  home: string;
  engine: string;
  name: string;
  start: number;
  meters: number;
  seconds: number;
  estimate: boolean;
  inbound?: boolean;
  dwell?: number;
};

function inbound(t: DistrictTrain, r: RegionDefinition): Trip {
  const first = t.calls[0];
  return {
    home: first.station,
    inbound: true,
    engine: locomotiveClass(t.engine)!.key,
    name: 'Dg ' + t.number,
    start: first.time,
    meters: distance(
      r,
      t.calls.map((c) => c.station),
    ),
    seconds: t.calls.at(-1)!.time - first.time,
    estimate: false,
  };
}

function transfer(run: Delivery, r: RegionDefinition): Trip {
  const { calls, seconds, loads } = run;
  const start = calls[0].time;
  const stops = run.path.filter((id) => loads.some((l) => l.to === id));
  return {
    home: r.distribution.hub,
    engine: transferEngine(r).key,
    name: 'Üb ' + stops.map((id) => location(r, id).name).join(' → '),
    start,
    meters: distance(
      r,
      calls.map((c) => c.station),
    ),
    seconds,
    estimate: loads.some((l) => l.estimate),
    dwell: 2 * (calls.at(-1)!.time - start - seconds) + r.distribution.wait,
  };
}

function tripsFor(
  run: Pick<RegionalFreight, 'district' | 'relayLog'>,
  day: number,
  r: RegionDefinition,
) {
  const trips: Trip[] = [];
  for (const train of run.district?.trains ?? []) {
    if (dayOf(train.calls[0].time) === day) trips.push(inbound(train, r));
  }
  if (run.district)
    for (const d of deliveryRuns(run.district, true, r))
      if (dayOf(d.calls[0].time) === day) trips.push(transfer(d, r));
  for (const { from, arrival } of run.relayLog ?? []) {
    const seconds = relaySeconds(from);
    if (dayOf(arrival - seconds) !== day) continue;
    trips.push({
      home: relayPaths[from].at(-1)!,
      engine: r.distribution.transferEngine,
      name: 'Zubringer ' + location(r, from).name,
      start: arrival - 2 * seconds - TURNAROUND,
      seconds,
      meters: distance(r, [from, ...relayPaths[from]]),
      estimate: false,
    });
  }
  return trips.sort((a, b) => a.start - b.start);
}

function newDuty(t: Trip) {
  const model = locomotiveClasses.find((c) => c.key === t.engine)!;
  return {
    home: t.home,
    model,
    trips: [] as Trip[],
    ready: 0,
    meters: 0,
    seconds: 0,
    total: 0,
    services: 0,
  };
}

type Duty = ReturnType<typeof newDuty>;
function serviceTime(d: Duty, t: Trip) {
  const meters = d.meters + 2 * t.meters;
  const use = tractionUse(meters);
  const due =
    meters > MAINTENANCE.km * 1000 ||
    d.seconds + 2 * t.seconds > MAINTENANCE.hours * 3600;
  if (!due && use.water <= d.model.water && use.fuel <= d.model.fuel) return 0;
  return MAINTENANCE.duration + SERVICE_DURATION.water + SERVICE_DURATION.coal;
}

function assign(fleet: Duty[], t: Trip, roster?: string[]) {
  let d = fleet.find(
    (d) =>
      d.home === t.home &&
      (roster || d.model.key === t.engine) &&
      d.ready + serviceTime(d, t) <= t.start,
  );
  if (!d) {
    const index = fleet.filter((d) => d.home === t.home).length;
    d = newDuty({ ...t, engine: roster?.[index] ?? t.engine });
    fleet.push(d);
  } else if (serviceTime(d, t)) {
    d.services++;
    d.meters = d.seconds = 0;
  }
  d.trips.push(t);
  d.meters += 2 * t.meters;
  d.total += 2 * t.meters;
  d.seconds += 2 * t.seconds;
  d.ready = readyAgain(t);
}

function readyAgain(t: Trip) {
  return t.start + 2 * t.seconds + (t.dwell ?? 0) + TURNAROUND + BRAKE_TEST;
}

export function peakVans(
  district: DistrictFreight,
  time: number,
  r: RegionDefinition,
) {
  const events = tripsFor({ district }, dayOf(time), r)
    .filter((t) => !t.inbound && t.home === r.distribution.hub)
    .flatMap((t) => [
      { time: t.start, change: 1 },
      { time: readyAgain(t), change: -1 },
    ])
    .sort((a, b) => a.time - b.time || a.change - b.change);
  let busy = 0,
    peak = 0;
  for (const event of events) {
    busy += event.change;
    peak = Math.max(peak, busy);
  }
  return peak;
}

export function freightDuties(
  run: Pick<RegionalFreight, 'district' | 'relayLog'>,
  time: number,
  r = defaultRegion(),
) {
  const fleet: Duty[] = [];
  for (const t of tripsFor(run, dayOf(time), r)) {
    const roster =
      t.home === r.distribution.hub ? r.distribution.transferFleet : undefined;
    assign(fleet, t, roster);
  }
  return fleet;
}
