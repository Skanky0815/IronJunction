import { currentEntry } from './timetable';
import { serviceRoute } from './line-plan';
import { stateLevel } from '../levels/catalog';
import { operation } from './run-intent';

import type {
  Consist,
  GameState,
  ServiceId,
  PassengerTraffic,
  ThroughTraffic,
} from '../shared/types';
import type { ScheduledRun } from '../shared/scheduled-run';
import { counterPlatform } from './counter-plan';
import { duty } from './level-services';
import { dwellTime, platformHalt } from './run-plan';
import { DOOR_SECONDS, openDoors } from './passenger-doors';
import { connectionDeparture } from './passenger-connection';
import type { OperatingRun } from './operating-runs';

function stopDelay(s: GameState, id: string) {
  const slot = s.scheduledRuns?.find((r) => r.consistId === id);
  if (slot) return (slot.arrivals[slot.slot] ?? slot.arrival) - slot.arrival;
  const c = s.consists.find((c) => c.id === id);
  const entry = c && currentEntry(s, 'passenger', c);
  if (entry?.arrival == null || entry.plannedArrival == null) return 0;
  return entry.arrival - entry.plannedArrival;
}

function recoverDwell(s: GameState, id: string, seconds: number) {
  if (!s.linked?.plans?.[id] || s.counterPassenger?.consistId === id)
    return seconds;
  const minimum = serviceRoute(stateLevel(s), 'passenger', id)?.minimumDwell;
  if (!minimum || minimum >= seconds) return seconds;
  return Math.max(minimum, seconds - Math.max(0, stopDelay(s, id)));
}

function duration(
  s: GameState,
  service: ServiceId,
  consistId: string,
  counter = false,
) {
  if (s.region) {
    const r = s.scheduledRuns?.find((x) => x.consistId === consistId);
    if (r)
      return r.phase === 'unloading' ||
        ((r.returnNumber || r.terminates) && r.phase === 'arriving')
        ? 30
        : Math.max(20, r.departure - s.time);
  }
  if (counter) return counterPlatform(s).lead;
  const seconds = dwellTime(s, service, consistId) ?? 0;
  if (service !== 'passenger') return seconds;
  const actual = recoverDwell(s, consistId, seconds);
  return duty(s, 'turn', service, consistId) ? actual / 2 : actual;
}

export function beginStop(
  s: GameState,
  c: Consist,
  service: ServiceId,
  counter = false,
) {
  openDoors(c);
  return duration(s, service, c.id, counter);
}

export function scheduledStop(s: GameState, c: Consist, r: ScheduledRun) {
  return beginStop(s, c, r.service, r.counter);
}

export function passengerCall(s: GameState, trip: OperatingRun) {
  return ['manual', 'turn', 'stop'].includes(operation(s, trip));
}

export function stopClock(s: GameState, trip: OperatingRun) {
  const total = duration(
    s,
    trip.service,
    trip.consistId,
    trip.kind === 'slot' && trip.run.counter,
  );
  const remaining = exchangeRemaining(s, trip, total);
  return {
    total,
    remaining: Math.max(0, remaining),
    elapsed: Math.max(0, total - remaining),
  };
}

function exchangeRemaining(s: GameState, trip: OperatingRun, total: number) {
  if (trip.kind === 'manual')
    return total - (s.time - (trip.run.arrival ?? s.time));
  if (trip.kind === 'transfer') return 0;
  if (trip.kind === 'slot') return trip.run.ready - s.time;
  return stopRemaining(s, trip.run);
}

export function stopRemaining(
  s: GameState,
  run: PassengerTraffic | ThroughTraffic | ScheduledRun,
) {
  if ('dwellRemaining' in run) return run.dwellRemaining;
  if ('departAt' in run) return run.departAt - s.time;
  return endOfStop(s, run) - s.time;
}

function endOfStop(s: GameState, r: ScheduledRun) {
  return r.phase === 'boarding' ? connectionDeparture(s, r) : r.ready;
}

export function prepareDeparture(s: GameState, c: Consist, r: ScheduledRun) {
  if (r.phase !== 'boarding' && (r.phase !== 'unloading' || r.counter)) return;
  if (!platformHalt(s.network, r.service, c.id) || c.doorHold !== undefined)
    return;
  if (s.time < r.ready - DOOR_SECONDS) return;
  const end = endOfStop(s, r);
  if (s.time >= end - DOOR_SECONDS) c.doorHold = end;
}
