import { serviceRoute } from './line-plan';
import { stateLevel } from '../levels/catalog';
import { DAY, dayOf, inServiceHours } from './service-day';
export { LINE_SLOTS } from '../levels/network/line-slots';
import type { GameState } from '../shared/types';
import type { LineId, Route } from '../levels/network/timetable';

export function routeFor(s: GameState, service: LineId, consistId?: string) {
  const level = stateLevel(s);
  const route = serviceRoute(level, service, consistId);
  if (
    !level ||
    !route ||
    !route.calls.includes(level.id) ||
    new Set(route.calls).size !== route.calls.length
  )
    throw Error('Ungültiger Zuglauf für ' + service);
  checkTiming(route, service);
  return route;
}
export function checkTiming(route: Route, service: LineId) {
  if (!Number.isFinite(route.interval) || route.interval < 1)
    throw Error('Ungültiger Takt für ' + service);
  if (route.first === null && !route.variable)
    throw Error('Fehlende erste Trasse');
  if (
    route.first !== null &&
    (!(route.first >= 0 && route.first < DAY) || !inServiceHours(route.first))
  )
    throw Error('Ungültige erste Trasse');
  const { variable, startDelay = 0 } = route;
  if (
    !Number.isFinite(startDelay) ||
    startDelay < 0 ||
    (variable &&
      (route.first !== null ||
        !variable.seed ||
        !Number.isFinite(variable.lead) ||
        variable.lead < 0 ||
        !Number.isFinite(variable.spread) ||
        variable.spread < 0 ||
        variable.spread >= 1 ||
        variable.restart < 0 ||
        variable.restart >= DAY ||
        !inServiceHours(variable.restart)))
  )
    throw Error('Ungültiger variabler Fahrplan für ' + service);
}
export function regularSlot(s: GameState, service: LineId, consistId?: string) {
  const { first, interval } = routeFor(s, service, consistId);
  if (first === null || !Number.isFinite(first) || first < 0 || first >= DAY)
    throw Error('Fehlende erste Trasse für ' + service);
  return { first, interval };
}

export function* dailySlots(
  first: number,
  interval: number,
  until = (dayOf(first) + 1) * DAY - 1,
) {
  for (let due = first; due <= until; due += interval)
    if (inServiceHours(due)) yield due;
}
