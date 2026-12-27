import { idleDemand } from './demand-traffic';
import { THROUGH_SERVICES } from '../shared/services';
import { overtakingRule } from './overtaking';
import { opposite, serviceEntry, serviceExit } from './service-portals';
import { travelOf } from './portals';
import { nextRotation } from './linked-rotation';
import { nextSlot } from './timetable';
import { LINE_SLOTS, routeFor, regularSlot } from './district-plan';
import type { LineId, Route } from '../levels/network/timetable';
import type {
  GameState,
  ThroughTraffic,
  ThroughServiceId,
  TravelDirection,
} from '../shared/types';
import { variantHash } from './vehicle-variants';
import {
  dailySeed,
  DAY,
  dayOf,
  inServiceHours,
  timeOfDay,
} from './service-day';

export const SPECIAL_LEAD = LINE_SLOTS.special.variable.lead;
export const SPECIAL_INTERVALS = [3600, 7200];

export function availableSlot(
  due: number,
  plan: NonNullable<Route['variable']>,
) {
  const start = dayOf(due) * DAY;
  let at = timeOfDay(due);
  for (const { from, until } of plan.reserved ?? [])
    if (at >= from && at < until) at = until;
  return start + at;
}

export function specialGap(
  s: GameState,
  t: Pick<ThroughTraffic, 'visit' | 'interval'>,
  service: LineId = 'special',
  base = s.time,
) {
  const variable = routeFor(s, service).variable;
  if (!variable) return t.interval;
  const { seed, spread, lead } = variable;
  const h = variantHash(
    `${seed}-${t.visit}`,
    dailySeed(s.seed, s.time),
    'abstand',
  );
  const gap = Math.max(
    lead,
    Math.round(t.interval * (1 - spread + 2 * spread * h)),
  );
  return availableSlot(base + gap, variable) - base;
}

export function specialAnnounceAt(
  t: Pick<ThroughTraffic, 'nextDue'>,
  lead: number = SPECIAL_LEAD,
) {
  return t.nextDue - lead;
}

export function announcementDue(s: GameState, service: LineId, due: number) {
  const plan = routeFor(s, service).variable;
  return !!plan && s.time >= specialAnnounceAt({ nextDue: due }, plan.lead);
}

type Timing = Pick<
  ThroughTraffic,
  'nextDue' | 'visit' | 'interval' | 'consistId' | 'direction'
>;
function finalWindow(
  s: GameState,
  id: ThroughServiceId,
  priority: ThroughServiceId,
  heading: TravelDirection,
) {
  const run = s[id];
  if (run && idleDemand(s, run.consistId)) return;
  if (
    !run?.enabled ||
    run.phase !== 'scheduled' ||
    !s.linked?.plans?.[run.consistId] ||
    travelOf(run.direction) !== heading ||
    dayOf(run.nextDue) !== dayOf(s.time) ||
    !inServiceHours(run.nextDue)
  )
    return;
  const rule = overtakingRule(s, id);
  if (!rule?.priority.includes(priority) || rule.windowSeconds <= 0) return;
  const next = run.nextDue + run.interval;
  if (dayOf(next) === dayOf(run.nextDue) && inServiceHours(next)) return;
  if (
    serviceEntry(s.network, id, heading).lineId !==
      serviceEntry(s.network, priority, heading).lineId ||
    serviceExit(s.network, id, heading).lineId !==
      serviceExit(s.network, priority, heading).lineId
  )
    return;
  return { at: run.nextDue, gap: rule.windowSeconds };
}

export function variableDispatch(
  s: GameState,
  service: ThroughServiceId,
  heading: TravelDirection,
  due: number,
) {
  const plan = routeFor(s, service).variable;
  if (
    !plan ||
    !s.linked ||
    !inServiceHours(due) ||
    dayOf(due) !== dayOf(s.time)
  )
    return due;
  const windows = THROUGH_SERVICES.map((id) =>
    finalWindow(s, id, service, heading),
  )
    .filter((w) => w !== undefined)
    .sort((a, b) => b.at + b.gap - (a.at + a.gap));
  let slot = due;
  for (const { at, gap } of windows) {
    if (slot >= at + gap || slot <= at - gap) continue;
    slot = at - gap;
  }
  return slot >= s.time + plan.lead &&
    inServiceHours(slot) &&
    availableSlot(slot, plan) === slot
    ? slot
    : due;
}

export function nextDispatch(s: GameState, service: LineId, t: Timing) {
  const demand = routeFor(s, service, t.consistId).demand;
  if (demand) return s.time + demand.lead;
  if (s.linked?.plans?.[t.consistId]) {
    const rotated = nextRotation(s, t);
    if (rotated !== undefined) return rotated;
    const { first, interval } = regularSlot(s, service, t.consistId);
    const next = t.nextDue + interval;
    return dayOf(next) === dayOf(t.nextDue) && inServiceHours(next)
      ? next
      : (dayOf(t.nextDue) + 1) * DAY + first;
  }
  if (!routeFor(s, service).variable)
    return nextSlot(t.nextDue, t.interval, s.time);
  const due = s.time + specialGap(s, t, service);
  return service === 'passenger'
    ? due
    : variableDispatch(s, service, opposite(travelOf(t.direction)), due);
}

export function variableSlot(
  s: GameState,
  service: LineId,
  visit: number,
  previous?: number,
) {
  const { variable, interval } = routeFor(s, service);
  if (!variable) throw Error('Fehlender variabler Takt für ' + service);
  const base = Math.max(s.time, previous ?? 0);
  const next = base + specialGap(s, { visit, interval }, service, base);
  return inServiceHours(next)
    ? next
    : availableSlot((dayOf(base) + 1) * DAY + variable.restart, variable);
}

export function clock(seconds: number) {
  const minutes = Math.floor(seconds / 60) % 1440;
  const hh = String(Math.floor(minutes / 60)).padStart(2, '0');
  const mm = String(minutes % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}
