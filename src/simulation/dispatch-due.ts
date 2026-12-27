import { regularRun } from './operating-runs';
import { demandRule } from './demand-traffic';
import { passengerFor } from './linked-rotation';
import type { Consist, GameState, ServiceId } from '../shared/types';
import { stationArrival, stationOf } from './station-arrival';
import { inServiceHours, nextServiceStart, DAY } from './service-day';

function freightDepartAt(s: GameState, c: Consist) {
  const f = s.freight!;
  if (f.phase === 'collecting') return f.availableAt;
  if (f.phase !== 'scheduled') return null;
  if (
    s.interlockingMode === 'automatic' &&
    !stationArrival(s, c, stationOf(s.network, f.stationId))
  )
    return null;
  return Math.max(f.nextDue, f.availableAt);
}

export function withinDispatchWindow(
  s: GameState,
  t: { consistId: string; nextDue: number },
  at = s.time,
) {
  if (s.linked?.plans?.[t.consistId]) {
    const trip = regularRun(s, t.consistId);
    const booked =
      trip &&
      demandRule(s, trip.service, t.consistId) &&
      s.consists.some((c) => c.id === t.consistId && c.train);
    return t.nextDue <= at && (inServiceHours(t.nextDue) || !!booked);
  }
  if (inServiceHours(at)) return true;
  if (
    t.nextDue < nextServiceStart(at) - DAY ||
    t.nextDue > at ||
    !inServiceHours(t.nextDue)
  )
    return false;
  const train = s.consists.find(
    (x) => x.id === t.consistId && x.offstage,
  )?.train;
  if (!train) return false;
  const entry = s.timetable.entries.findLast(
    (e) => e.number === train.number && e.category === train.category,
  );
  return entry?.arrival === null && entry.departure === null;
}

function regularDepartAt(s: GameState, service: ServiceId, c: Consist) {
  const p = service === 'passenger' ? passengerFor(s, c.id) : s[service];
  if (!p || p.phase !== 'scheduled' || !p.enabled) return null;
  if (!withinDispatchWindow(s, p)) return null;
  return Math.max(p.nextDue, p.availableAt);
}

export function dueAtNeighbour(s: GameState, service: ServiceId, c: Consist) {
  const at =
    service === 'freight'
      ? freightDepartAt(s, c)
      : regularDepartAt(s, service, c);
  return at !== null && s.time >= at;
}
