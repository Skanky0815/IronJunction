import {
  addFreight,
  attachOpeningFreight,
  mixedWagon,
} from './mixed-passenger';
import { regionalPlatform, regionalStop } from './regional-platform';
import { placePassenger } from './passenger-storage';
import { counterPlatform } from './counter-plan';
import { scheduledPlatforms } from '../levels/regions/operation';
import { operatingRegion } from '../levels/regions';
import type { Consist, GameState } from '../shared/types';
import { initialRunState, type ScheduledRun } from '../shared/scheduled-run';
import { passengerPlan, type PassengerDuty } from './passenger-plan';
import { parked } from './level-kit';
import { offstageAt, portalById } from './portals';
import { consistLength } from './track';
import { neighbourPortal } from './neighbour-connection';
import { DAY, dayOf } from './service-day';

type Journey = PassengerDuty['runs'][number];

function serviceFor(category: Journey['path']['category']) {
  return category === 'P'
    ? 'passenger'
    : category === 'S'
      ? 'rapid'
      : 'express';
}
function platform(
  s: GameState,
  run: Journey,
  entry: string,
  terminal: boolean,
) {
  const plan = scheduledPlatforms(s);
  const track = terminal
    ? (plan.byConsist?.[run.vehicles[0].id] ?? plan.terminal)
    : plan.through[entry];
  if (!track || !s.network.edges[track])
    throw Error('Fehlendes Bahnsteiggleis für ' + run.path.number);
  return track;
}
function identity(run: Journey, entry: string, exit: string) {
  return {
    ...initialRunState(),
    number: run.path.number,
    slot: run.path.slot,
    entry,
    exit,
    consistId: run.vehicles[0].id,
    visit: 1,
  };
}
function stop(
  s: GameState,
  run: Journey,
  following?: Journey,
): ScheduledRun | undefined {
  const { calls, slot, category } = run.path;
  const i = calls.findIndex((c) => c.id === s.levelId);
  if (i < 0) return;
  const here = calls[i];
  const origin = i === 0,
    terminal = i === calls.length - 1;
  const { entry, exit } = connections(s, run, i);
  const arrival = here.arrival ?? slot - counterPlatform(s).lead;
  const departure = here.departure ?? following?.path.slot ?? arrival;
  return {
    ...identity(run, entry.id, exit.id),
    service: serviceFor(category),
    arrival,
    departure,
    track: origin
      ? counterPlatform(s).track
      : platform(s, run, entry.id, terminal),
    counter: origin || undefined,
    due: origin ? arrival : here.due,
    returnNumber: terminal ? following?.path.number : undefined,
    terminates: (terminal && !following) || undefined,
  };
}
function visits(s: GameState, d: PassengerDuty) {
  return d.runs.flatMap((run, i) => {
    if (i && run.path.calls[0].id === s.levelId) return [];
    const r = stop(s, run, d.runs[i + 1]);
    return r ? [{ r, run }] : [];
  });
}
function stages(s: GameState, id: string, time: number) {
  const duty = passengerPlan(time, operatingRegion(s)).find(
    (d) => d.runs[0].vehicles[0].id === id,
  )!;
  return visits(s, duty);
}
function position(
  s: GameState,
  c: Consist,
  { run, r }: ReturnType<typeof visits>[number],
) {
  delete c.train;
  if (r.counter) {
    if (!r.coachId) {
      delete c.offstage;
      c.vehicleIds = run.vehicles.map((v) => v.id);
      placePassenger(s, r, c);
    }
    c.status = 'Abgestellt für ' + run.path.category + ' ' + r.number;
    return;
  }
  c.vehicleIds = run.vehicles.map((v) => v.id);
  c.movementMode = 'train';
  c.status = 'Bereit für ' + run.path.category + ' ' + r.number;
  Object.assign(
    c,
    offstageAt(portalById(s.network, r.entry), consistLength(s, c)),
  );
}
export function localPassengers(s: GameState) {
  s.scheduledRuns = [];
  for (const d of passengerPlan(s.time, operatingRegion(s))) {
    const first = visits(s, d)[0];
    if (!first) continue;
    for (const v of first.run.vehicles) s.vehicles[v.id] = structuredClone(v);
    const c = parked(first.r.consistId, [], first.r.track, 0, '');
    position(s, c, first);
    s.consists.push(c);
    s.scheduledRuns.push(first.r);
  }
  attachOpeningFreight(s);
}
export function regionDay(s: GameState, r: ScheduledRun, time = s.time) {
  return stages(s, r.consistId, time).map((x) =>
    x.r.slot === r.slot && time === s.time ? r : x.r,
  );
}
export function validRegionSlot(s: GameState, r: ScheduledRun) {
  const ref = stages(s, r.consistId, r.slot).find(
    (x) => x.r.slot === r.slot,
  )?.r;
  return (
    ref &&
    (r.track === ref.track ||
      (regionalStop(ref) && !!regionalPlatform(s.network, ref, r.track))) &&
    (
      [
        'number',
        'counter',
        'entry',
        'exit',
        'arrival',
        'departure',
        'due',
        'returnNumber',
        'terminates',
      ] as const
    ).every((k) => r[k] === ref[k])
  );
}
export function rotateRegion(
  s: GameState,
  c: Consist,
  r: ScheduledRun,
  reset = false,
) {
  const time = reset ? s.time : r.slot;
  const next =
    stages(s, c.id, time).find((x) => reset || x.r.slot > time) ??
    stages(s, c.id, time + DAY)[0];
  if (next.r.counter) next.r.coachId = r.coachId;
  const freight = reset
    ? c.vehicleIds.filter((id) => mixedWagon(s, r, id))
    : [];
  position(s, c, next);
  if (freight.length) addFreight(s, c, next.r, freight);
  if (!reset && dayOf(time) === dayOf(next.r.slot))
    Object.assign(next.r, {
      actual: r.actual,
      arrivals: r.arrivals,
      stops: r.stops,
    });
  Object.assign(r, next.r, { visit: r.visit + 1 });
}

function connections(s: GameState, run: Journey, i: number) {
  const { calls, number, category } = run.path;
  const entry = neighbourPortal(
    s.network,
    calls[i - 1]?.id ?? calls[1].id,
    'inbound',
    serviceFor(category),
  );
  const exit = neighbourPortal(
    s.network,
    calls[i + 1]?.id ?? calls[i - 1].id,
    'outbound',
    serviceFor(category),
  );
  if (!entry || !exit) throw Error('Fehlender Anschluss für ' + number);
  return { entry, exit };
}
