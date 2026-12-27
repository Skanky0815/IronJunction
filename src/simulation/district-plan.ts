import { serviceRoute } from './line-plan';
import { stateLevel } from '../levels/catalog';
import { DAY, dayOf, inServiceHours, SERVICE_END } from './service-day';
export { LINE_SLOTS } from '../levels/network/line-slots';
import type { GameState } from '../shared/types';
import type { LineId, Route } from '../levels/network/timetable';

export function activeRoute(s: GameState, route: Route) {
  if (
    route.partnerInterval === undefined ||
    !s.linked ||
    route.calls.length !== 1
  )
    return route;
  const [station] = route.calls;
  const other =
    station === s.levelId
      ? s.linked.partner
      : station === s.linked.partner
        ? s.levelId
        : undefined;
  return other === route[route.partnerInterval.end]
    ? { ...route, interval: route.partnerInterval.seconds }
    : route;
}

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
  return activeRoute(s, route);
}
export function checkTiming(route: Route, service: LineId) {
  if (
    route.minimumDwell !== undefined &&
    (service !== 'passenger' ||
      !Number.isFinite(route.minimumDwell) ||
      route.minimumDwell <= 0)
  )
    throw Error('Ungültiger Mindesthalt für ' + service);
  if (route.demand) checkDemand(route, service);
  if (route.partnerInterval) checkPartnerInterval(route, route.partnerInterval);
  if (!Number.isFinite(route.interval) || route.interval < 1)
    throw Error('Ungültiger Takt für ' + service);
  if (route.first === null && !route.variable)
    throw Error('Fehlende erste Trasse');
  if (
    route.first !== null &&
    (!(route.first >= 0 && route.first < DAY) || !inServiceHours(route.first))
  )
    throw Error('Ungültige erste Trasse');
  if (route.reliefs?.length) checkRotations(route, service);
  checkVariableTiming(route, service);
}

function checkDemand(route: Route, service: LineId) {
  const { lead, separation, minimumWagons } = route.demand!;
  if (
    route.variable ||
    route.reliefs ||
    route.partnerInterval ||
    ![lead, separation].every(
      (x) => Number.isFinite(x) && x >= 0 && x < route.interval,
    ) ||
    !Number.isSafeInteger(minimumWagons) ||
    minimumWagons < 1
  )
    throw Error('Ungültige Bedarfstrasse für ' + service);
}

function checkVariableTiming(route: Route, service: LineId) {
  const { variable, startDelay = 0 } = route;
  if (variable?.reserved) checkWindows(variable.reserved);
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
function checkPartnerInterval(
  route: Route,
  { seconds, end }: NonNullable<Route['partnerInterval']>,
) {
  if (
    route.calls.length !== 1 ||
    route.variable ||
    (end !== 'origin' && end !== 'destination') ||
    !Number.isInteger(seconds) ||
    seconds < 600 ||
    seconds > 43200
  )
    throw Error('Ungültiger Takt am gekoppelten Streckenende');
}

function checkWindows(windows: NonNullable<Route['variable']>['reserved']) {
  let end = 0;
  for (const { from, until } of windows ?? []) {
    if (
      !inServiceHours(from) ||
      from < end ||
      !(from < until && until < SERVICE_END)
    )
      throw Error('Ungültiges Trassenfenster');
    end = until;
  }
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

function checkRotations(route: Route, service: LineId) {
  const names = route.reliefs!;
  const count = Math.ceil((SERVICE_END - route.first!) / route.interval);
  if (
    service !== 'passenger' ||
    route.first === null ||
    route.variable ||
    count % 2 ||
    count < 2 * (1 + names.length) ||
    names.some((n) => !n.trim()) ||
    new Set(names).size !== names.length
  )
    throw Error('Ungültige Umläufe für ' + service);
}
