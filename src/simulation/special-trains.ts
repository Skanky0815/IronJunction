import { nextSlot } from './timetable';
import { LINE_SLOTS, routeFor } from './district-plan';
import type { LineId } from '../levels/network/timetable';
import type { GameState, ThroughTraffic } from '../shared/types';
import { variantHash } from './vehicle-variants';
import { dailySeed, DAY, dayOf, inServiceHours } from './service-day';

export const SPECIAL_LEAD = LINE_SLOTS.special.variable.lead;
export const SPECIAL_INTERVALS = [3600, 7200];

export function specialGap(
  s: GameState,
  t: Pick<ThroughTraffic, 'visit' | 'interval'>,
  service: LineId = 'special',
) {
  const variable = routeFor(s, service).variable;
  if (!variable) return t.interval;
  const { seed, spread, lead } = variable;
  const h = variantHash(
    `${seed}-${t.visit}`,
    dailySeed(s.seed, s.time),
    'abstand',
  );
  return Math.max(lead, Math.round(t.interval * (1 - spread + 2 * spread * h)));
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

type Timing = Pick<ThroughTraffic, 'nextDue' | 'visit' | 'interval'>;
export function nextDispatch(s: GameState, service: LineId, t: Timing) {
  return routeFor(s, service).variable
    ? s.time + specialGap(s, t, service)
    : nextSlot(t.nextDue, t.interval, s.time);
}

export function variableSlot(
  s: GameState,
  service: LineId,
  visit: number,
  previous?: number,
) {
  const { variable, interval } = routeFor(s, service);
  if (!variable) throw Error('Fehlender variabler Takt für ' + service);
  const next =
    Math.max(s.time, previous ?? 0) +
    specialGap(s, { visit, interval }, service);
  return inServiceHours(next)
    ? next
    : (dayOf(s.time) + 1) * DAY + variable.restart;
}

export function clock(seconds: number) {
  const minutes = Math.floor(seconds / 60) % 1440;
  const hh = String(Math.floor(minutes / 60)).padStart(2, '0');
  const mm = String(minutes % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}
