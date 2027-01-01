import { networkCalls, timedPlan } from './network-calls';
import { lineStop, lineEnds } from './line-plan';
import { stateLevel } from '../levels/catalog';
import type { Consist, GameState, TravelDirection } from '../shared/types';
import type { ScheduledRun } from '../shared/scheduled-run';
import { regularSlot, routeFor } from './district-plan';
import { networkAnchor } from './network-schedule';
import { duty, linkedDirection } from './level-services';
import { timeOfDay } from './service-day';
import { opposite, serviceEntry, serviceExit } from './service-portals';
import {
  alternatingDirection,
  callTiming,
  lineSeconds,
  linkedCall,
  nextCount,
  runNumber,
} from './run-plan';

type Service = ScheduledRun['service'];

function indexOf(
  s: GameState,
  service: Service,
  slot: number,
  visit: number,
  consistId?: string,
) {
  const route = routeFor(s, service, consistId);
  if (route.variable || route.demand) return visit - 1;
  const { first, interval } = regularSlot(s, service, consistId);
  return Math.round((timeOfDay(slot) - first) / interval);
}
function stopTrack(
  s: GameState,
  service: Service,
  direction: TravelDirection,
  consistId?: string,
) {
  const turn = duty(s, 'turn', service, consistId);
  if (turn) return turn.track;
  const yard = duty(s, 'exchange', service, consistId)?.yard;
  if (yard) return direction === yard.dropDirection ? yard.drop : yard.arrival;
  return duty(s, 'stop', service, consistId)![direction];
}
export function linkedRoute(
  s: GameState,
  service: Service,
  slot: number,
  visit: number,
  consistId?: string,
) {
  const stop = lineStop(s, consistId);
  const first = stop?.line.direction ?? linkedDirection(s, service);
  const index = indexOf(s, service, slot, visit, consistId);
  const turn = duty(s, 'turn', service, consistId);
  const direction = turn ? first : alternatingDirection(first, index);
  const number =
    runNumber(s, service, nextCount(0, first), first, consistId) + index;
  if (stop)
    return { direction, number, ...lineEnds(stateLevel(s)!, stop, direction) };
  return {
    direction,
    number,
    entry: serviceEntry(s.network, service, direction).id,
    exit: serviceExit(
      s.network,
      service,
      turn ? opposite(direction) : direction,
    ).id,
    track: stopTrack(s, service, direction, consistId),
  };
}

export function departureNumber(s: GameState, r: ScheduledRun) {
  if (s.region) return r.returnNumber ?? r.number;
  return !r.counter && duty(s, 'turn', r.service, r.consistId)
    ? r.number + 1
    : r.number;
}

export function linkedSchedule(
  s: GameState,
  c: Consist,
  service: Service,
  slot: number,
  visit: number,
) {
  const route = linkedRoute(s, service, slot, visit, c.id);
  const { direction, ...path } = route;
  const forward = isForward(s, c, service, direction);
  const plan = timedPlan(s, routeFor(s, service, c.id), service, forward);
  const call = plan.sections
    ? networkCalls(plan, service, forward, slot).find(
        (t) => t.id === stateLevel(s)!.id,
      )!
    : localCall(s, c, service, slot, route, forward);
  const turn = duty(s, 'turn', service, c.id);
  const offset = turn?.returnAfter ?? plan.interval;
  return {
    ...path,
    slot,
    visit,
    service,
    consistId: c.id,
    due: call.due,
    arrival: call.arrival!,
    departure: turn ? slot + offset : call.departure!,
  };
}
function localCall(
  s: GameState,
  c: Consist,
  service: Service,
  slot: number,
  route: ReturnType<typeof linkedRoute>,
  forward: boolean,
) {
  const { direction, ...path } = route;
  const { runIn, dwell } = callTiming(
    stateLevel(s)!,
    service,
    direction,
    lineStop(s, c.id)?.line.id,
  );
  const travel = lineSeconds(s, c, service, direction, path.entry) + runIn;
  const anchor = networkAnchor(s, c, service, forward, slot, dwell);
  return linkedCall(anchor.inbound, anchor.at, travel, dwell);
}

function isForward(
  s: GameState,
  c: Consist,
  service: Service,
  direction: TravelDirection,
) {
  return (
    direction ===
    (lineStop(s, c.id)?.line.direction ?? linkedDirection(s, service))
  );
}
