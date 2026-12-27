import { stateLevel } from '../levels/catalog';
import type { Route, LineId } from '../levels/network/timetable';
import type {
  Consist,
  GameState,
  ThroughTraffic,
  ThroughServiceId,
} from '../shared/types';
import type { ScheduledRun } from '../shared/scheduled-run';
import { serviceRoute } from './line-plan';
import { exchangeAction } from './exchange-plan';
import { yard } from './level-services';
import { demandKey } from './linked-schedule';
import { pickup } from './scheduled-exchange';
import { pendingPurchases } from './procurement';
import { operatingRuns, regularRun } from './operating-runs';
import { runEnds } from './run-intent';
import { lineTrainOf } from './virtual-line';
import { dayOf, inServiceHours } from './service-day';
import { lineFor } from './train-services';
import { callTiming } from './run-plan';
import { assignTrain, trainLabel } from './train-numbers';
import { announceTrain } from './timetable';
import { travelOf, portalById } from './portals';
import { inboundDirection, serviceEntry } from './service-portals';
import { emit } from './engine-events';
import { clock } from './special-trains';

type Rule = NonNullable<Route['demand']>;
export function demandRule(s: GameState, service: LineId, id: string) {
  return serviceRoute(stateLevel(s), service, id)?.demand;
}

export function idleDemand(s: GameState, id: string) {
  const trip = regularRun(s, id);
  return (
    !!trip &&
    !!demandRule(s, trip.service, id) &&
    !s.consists.find((c) => c.id === id)?.train
  );
}

function sourceReady(s: GameState, c: Consist, r: ScheduledRun, rule: Rule) {
  const action = exchangeAction(s, r);
  if (!action) return loaded(s, c, rule);
  const delivery = pendingPurchases(s).length > 0;
  if (action === 'drop')
    return delivery || c.vehicleIds.length - yard(s).core >= rule.minimumWagons;
  const group = pickup(s, c);
  return delivery || (!!group && group.vehicleIds.length >= rule.minimumWagons);
}

function loaded(s: GameState, c: Consist, rule: Rule) {
  return (
    c.vehicleIds.filter((id) => s.vehicles[id].load > 0).length >=
    rule.minimumWagons
  );
}

function passage(
  s: GameState,
  c: Consist,
  service: LineId,
  visit: number,
  portal: string,
) {
  const link = s.linked;
  const end = portalById(s.network, portal).link;
  if (
    !link?.plans?.[c.id] ||
    end.kind !== 'virtual' ||
    end.neighbourId !== link.partner
  )
    return;
  const route = serviceRoute(stateLevel(s), service, c.id)!;
  return (
    Object.values(link.inbox ?? {}).find(
      (p) =>
        p.id ===
        link.partner + ':' + demandKey(service, route, visit, p.train.number),
    ) ?? null
  );
}

function pathAvailable(s: GameState, c: Consist, due: number, rule: Rule) {
  if (!inServiceHours(due) || !inServiceHours(s.time) || !c.vehicleIds.length)
    return false;
  const own = regularRun(s, c.id)!;
  const { entry, exit } = runEnds(s, own);
  const lines = [entry.lineId, exit.lineId];
  return !operatingRuns(s).some((other) => {
    if (other.kind !== 'dispatch' && other.kind !== 'slot') return false;
    if (other.consistId === c.id) return false;
    const ends = runEnds(s, other);
    if (other.phase !== 'scheduled') return ends.exit.lineId === entry.lineId;
    if (idleDemand(s, other.consistId)) return false;
    if (other.kind === 'dispatch' && !other.run.enabled) return false;
    if (
      other.kind === 'slot' &&
      ends.exit.lineId === entry.lineId &&
      other.run.departure >= s.time &&
      other.run.departure <= due + rule.separation
    )
      return true;
    if (Math.abs(other.due - due) >= rule.separation) return false;
    const route = serviceRoute(stateLevel(s), other.service, other.consistId);
    if (route?.demand || route?.variable) return false;
    return (
      lines.includes(ends.entry.lineId) || lines.includes(ends.exit.lineId)
    );
  });
}

function booking(
  s: GameState,
  c: Consist,
  service: LineId,
  rule: Rule,
  visit: number,
  portal: string,
  earliest: number,
  ready: () => boolean,
) {
  const p = passage(s, c, service, visit, portal);
  if (p !== undefined)
    return p && p.at <= s.time ? { due: p.at, train: p.train } : undefined;
  const due = Math.ceil(s.time) + rule.lead;
  if (due < earliest || !ready() || !pathAvailable(s, c, due, rule)) return;
  return { due, train: undefined };
}
function notify(s: GameState, c: Consist, arrival: number) {
  emit(
    s,
    trainLabel(c.train) + ' angefordert · Ankunft ' + clock(arrival) + ' Uhr.',
  );
}

export function bookExchange(s: GameState, c: Consist, r: ScheduledRun) {
  const rule = demandRule(s, r.service, c.id);
  if (!rule || c.train) return true;
  const order = booking(s, c, r.service, rule, r.visit, r.entry, r.slot, () =>
    sourceReady(s, c, r, rule),
  );
  if (!order) return false;
  const { due, train } = order;
  const direction = inboundDirection(r.service, r.entry, s.network);
  const assigned = assignTrain(s, c, r.service, direction);
  if (train) Object.assign(assigned, train);
  r.number = assigned.number;
  const shift = train
    ? due + callTiming(stateLevel(s)!, r.service, direction).runIn - r.arrival
    : due - r.due;
  r.slot = due;
  r.arrival += shift;
  r.departure += shift;
  r.due = due;
  notify(s, c, r.arrival);
  return true;
}

function manifest(
  s: GameState,
  c: Consist,
  service: ThroughServiceId,
  rule: Rule,
) {
  if (!loaded(s, c, rule)) return false;
  if (s.linked?.plans?.[c.id]) return true;
  return !s.timetable.entries.some(
    (e) =>
      e.service === service &&
      e.plannedArrival !== null &&
      dayOf(e.plannedArrival) === dayOf(s.time),
  );
}

export function bookThrough(
  s: GameState,
  c: Consist,
  t: ThroughTraffic,
  service: ThroughServiceId,
) {
  const rule = demandRule(s, service, c.id);
  if (!rule) return true;
  if (lineTrainOf(s, c.id)?.direction === 'outbound' || !t.enabled)
    return false;
  if (c.train) return true;
  const direction = travelOf(t.direction);
  const portal = serviceEntry(s.network, service, direction);
  const order = booking(
    s,
    c,
    service,
    rule,
    t.visit + 1,
    portal.id,
    Math.max(t.nextDue, t.availableAt),
    () => manifest(s, c, service, rule),
  );
  if (!order) return false;
  t.nextDue = order.due;
  confirmThrough(s, c, service, order, direction);
  return true;
}
function confirmThrough(
  s: GameState,
  c: Consist,
  service: ThroughServiceId,
  order: NonNullable<ReturnType<typeof booking>>,
  direction: ReturnType<typeof travelOf>,
) {
  const entry = announceTrain(s, service, c, direction, order.due);
  if (order.train) {
    c.train = { ...order.train };
    entry.number = order.train.number;
    const arrival = order.due + lineFor(s, service).runIn[direction];
    if (entry.plannedDeparture !== null)
      entry.plannedDeparture += arrival - entry.plannedArrival!;
    entry.plannedArrival = arrival;
  }
  notify(s, c, entry.plannedArrival!);
}
