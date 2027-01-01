import { rotateRegion, regionDay } from './region-slots';
import { demandRule } from './demand-traffic';
import { stateLevel } from '../levels/catalog';
import { dailyPattern } from './run-plan';
import { exchangeAction } from './exchange-plan';
import { linkedSchedule } from './linked-plan';

import { slotRuns } from './operating-runs';
import {
  jobForConsist,
  type Duty,
  duty,
  firstSlot,
  yard,
  linkedDirection,
} from './level-services';
import { neighbourAtPortal } from './neighbours';
import { scheduledConsist } from './service-stock';

import { variableSlot, announcementDue } from './special-trains';
import { counterDay, resetCounter, startCounter } from './district-counter';
import type { Consist, GameState } from '../shared/types';
import { initialRunState, type ScheduledRun } from '../shared/scheduled-run';
import { regularSlot, routeFor } from './district-plan';
import { DAY, dayOf, inServiceHours } from './service-day';
import { goodsTrain, plannedTrain, unloadGoods } from './scheduled-exchange';
import { offstageAt, portalById } from './portals';
import { consistLength } from './track';

type Service = ScheduledRun['service'];
function initialSlot(s: GameState, service: Service, consistId: string) {
  return routeFor(s, service, consistId).variable
    ? variableSlot(s, service, 1)
    : firstSlot(s, service, consistId);
}

function step(s: GameState, service: Service, consistId: string) {
  return (
    regularSlot(s, service, consistId).interval *
    (duty(s, 'turn', service, consistId)?.slots ?? 1)
  );
}
function schedule(
  s: GameState,
  c: Consist,
  service: Service,
  slot: number,
  visit: number,
): ScheduledRun {
  const train =
    !s.linked?.plans?.[c.id] && duty(s, 'exchange', service, c.id)
      ? plannedTrain(s, c)
      : c;
  return {
    ...initialRunState(),
    ...linkedSchedule(s, train, service, slot, visit),
  };
}

function prepare(s: GameState, c: Consist, r: ScheduledRun) {
  if (
    duty(s, 'exchange', r.service, r.consistId) &&
    c.vehicleIds.length === yard(s).core
  )
    r.track = yard(s).arrival;
  delete c.train;
  Object.assign(
    c,
    offstageAt(portalById(s.network, r.entry), consistLength(s, c)),
  );
  c.movementMode = 'train';
  if (!routeFor(s, r.service, r.consistId).variable)
    c.status = 'Bereit in ' + neighbourAtPortal(s.network, r.entry).name;
  return r;
}

function through(s: GameState, job: Extract<Duty, { kind: 'stop' }>) {
  const service = job.service;
  if (service === 'passenger')
    throw Error('Personenzug ohne zugeordneten Verband.');
  return scheduledConsist(s, service, job[linkedDirection(s, service)]);
}
export function specialRun(s: GameState, c?: Consist, previous?: ScheduledRun) {
  const service = previous?.service ?? 'special';
  const stop = duty(s, 'stop', service);
  if (!stop) throw Error('Fehlender Halt für ' + service);
  const train = c ?? through(s, stop);
  const visit = (previous?.visit ?? 0) + 1;
  const slot = variableSlot(s, service, visit, previous?.slot);
  return prepare(s, train, schedule(s, train, service, slot, visit));
}
export function registerRun(
  s: GameState,
  job: Exclude<Duty, { kind: 'manual' | 'dispatch' }>,
) {
  const runs = (s.scheduledRuns ??= []);
  const c =
    job.kind === 'turn'
      ? s.consists.find((c) => c.id === job.consist)!
      : job.kind === 'exchange'
        ? goodsTrain(s)
        : job.line
          ? s.consists.find((c) => c.id === job.line!.consist)!
          : through(s, job);
  runs.push(
    prepare(
      s,
      c,
      schedule(s, c, job.service, initialSlot(s, job.service, c.id), 1),
    ),
  );
  if (job.kind === 'turn') startCounter(s, c);
}

function today<T>(s: GameState, values: Record<number, T>) {
  return Object.fromEntries(
    Object.entries(values).filter(
      ([time]) => dayOf(Number(time)) === dayOf(s.time),
    ),
  );
}

function demandDay(s: GameState, r: ScheduledRun) {
  const c = s.consists.find((c) => c.id === r.consistId)!;
  const slots = Object.keys(r.actual)
    .map(Number)
    .filter((at) => at < r.slot)
    .sort((a, b) => a - b);
  const past = slots.flatMap((at, i) => {
    const log = s.timetable.entries.find(
      (e) => e.service === r.service && e.departure === r.actual[at],
    );
    if (!log || log.plannedArrival === null || log.plannedDeparture === null)
      return [];
    const prior = schedule(s, c, r.service, at, r.visit - slots.length + i);
    return [
      {
        ...prior,
        due: at,
        arrival: log.plannedArrival,
        departure: log.plannedDeparture,
        number: log.number,
      },
    ];
  });
  return c.train ? [...past, r] : past;
}

function followingSlot(s: GameState, r: ScheduledRun) {
  const demand = demandRule(s, r.service, r.consistId);
  if (demand) return s.time + demand.lead;
  if (routeFor(s, r.service, r.consistId).variable)
    return variableSlot(s, r.service, r.visit + 1, r.slot);
  const next = r.slot + step(s, r.service, r.consistId);
  return inServiceHours(next)
    ? next
    : (dayOf(r.slot) + 1) * DAY + regularSlot(s, r.service, r.consistId).first;
}
export function nextRun(s: GameState, c: Consist, r: ScheduledRun) {
  if (s.region) return rotateRegion(s, c, r);
  if (r.counter) return resetCounter(s, c, r, r.slot);
  const slot = followingSlot(s, r);
  if (exchangeAction(s, r) === 'collect') unloadGoods(s, c);
  const next = prepare(s, c, schedule(s, c, r.service, slot, r.visit + 1));
  next.actual = today(s, r.actual);
  next.arrivals = today(s, r.arrivals);
  next.stops = today(s, r.stops);
  Object.assign(r, next);
}

export function scheduledDay(s: GameState) {
  return slotRuns(s)
    .flatMap((r) => {
      if (s.region) return regionDay(s, r);
      if (demandRule(s, r.service, r.consistId)) return demandDay(s, r);
      if (routeFor(s, r.service, r.consistId).variable)
        return announcementDue(s, r.service, r.due) ? [r] : [];
      if (r.counter) return counterDay(s, r);
      const train = s.consists.find((x) => x.id === r.consistId)!;
      const coaches = s.consists.find((x) => x.id === r.coachId);
      const c = coaches
        ? { ...train, vehicleIds: [...train.vehicleIds, ...coaches.vehicleIds] }
        : train;
      return daySlots(s, r).map(({ slot }) =>
        slot === r.slot ? r : schedule(s, c, r.service, slot, r.visit),
      );
    })
    .sort((a, b) => a.arrival - b.arrival);
}

export function resetScheduledRuns(s: GameState) {
  for (const r of slotRuns(s)) {
    const c = s.consists.find((c) => c.id === r.consistId)!;
    delete r.coachId;
    if (s.region) {
      rotateRegion(s, c, r, true);
      continue;
    }
    if (r.counter) {
      Object.assign(
        c,
        offstageAt(portalById(s.network, r.exit), consistLength(s, c)),
      );
      resetCounter(s, c, r, s.time);
      Object.assign(r, { actual: {}, stops: {}, arrivals: {} });
      continue;
    }
    if (demandRule(s, r.service, r.consistId)) {
      r.slot = initialSlot(s, r.service, r.consistId);
      r.ready = 0;
      Object.assign(r, { actual: {}, stops: {}, arrivals: {} });
      continue;
    }
    const slot = initialSlot(s, r.service, r.consistId);
    const visit = routeFor(s, r.service, r.consistId).variable
      ? 1
      : r.visit + 1;
    Object.assign(r, prepare(s, c, schedule(s, c, r.service, slot, visit)));
  }
}

function daySlots(s: GameState, r: ScheduledRun) {
  const level = stateLevel(s)!;
  const job = jobForConsist(level, r.service, r.consistId);
  if (!job || job.kind === 'manual')
    throw Error('Fehlender Zugdienst ' + r.consistId);
  const route = routeFor(s, r.service, r.consistId);
  const stride = job.kind === 'turn' ? job.slots : 1;
  return dailyPattern(level, job, route, s.time).filter(
    (_, i) => i % stride === 0,
  );
}
