import { awaitingTransfer } from './district-gate';
import type { Consist, GameState, ServiceId } from '../shared/types';
import { stationArrival, stationOf } from './station-arrival';
import { inServiceHours } from './service-day';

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

function regularDepartAt(s: GameState, service: ServiceId, c: Consist) {
  const p =
    c.id === s.counterPassenger?.consistId ? s.counterPassenger : s[service];
  if (!p || p.phase !== 'scheduled' || !p.enabled) return null;
  if (!inServiceHours(s.time)) return null;
  return Math.max(p.nextDue, p.availableAt);
}

export function dueAtNeighbour(s: GameState, service: ServiceId, c: Consist) {
  if (awaitingTransfer(s, c)) return false;
  const at =
    service === 'freight'
      ? freightDepartAt(s, c)
      : regularDepartAt(s, service, c);
  return at !== null && s.time >= at;
}
