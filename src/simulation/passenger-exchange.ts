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
import type { OperatingRun } from './operating-runs';

function duration(
  s: GameState,
  service: ServiceId,
  consistId: string,
  counter = false,
) {
  if (counter) return counterPlatform(s).lead;
  const seconds = dwellTime(s, service, consistId) ?? 0;
  return service !== 'freight' && duty(s, 'turn', service, consistId)
    ? seconds / 2
    : seconds;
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
  return endOfStop(run) - s.time;
}

function endOfStop(r: ScheduledRun) {
  return r.phase === 'boarding' ? Math.max(r.ready, r.departure) : r.ready;
}

export function prepareDeparture(s: GameState, c: Consist, r: ScheduledRun) {
  if (r.phase !== 'boarding' && r.phase !== 'unloading') return;
  if (!platformHalt(s.network, r.service, c.id) || c.doorHold !== undefined)
    return;
  const end = endOfStop(r);
  if (s.time >= end - DOOR_SECONDS) c.doorHold = end;
}
