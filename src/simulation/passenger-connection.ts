import { stateLevel } from '../levels/catalog';
import type { ScheduledRun } from '../shared/scheduled-run';
import type { GameState } from '../shared/types';
import { lineEnds, namedStop } from './line-plan';
import { inServiceHours } from './service-day';

export function passengerConnection(s: GameState, r: ScheduledRun) {
  if (r.service !== 'passenger' || r.counter) return;
  const level = stateLevel(s);
  const stop = namedStop(level, r.consistId);
  const rule = stop?.line.route.connection;
  if (!level || !stop || !rule || rule.station !== level.id) return;
  if (lineEnds(level, stop, stop.line.direction).exit !== r.exit) return;
  const slot = r.slot + rule.slotOffset;
  if (!inServiceHours(slot)) return;
  const feeder = s.scheduledRuns?.find(
    (other) => namedStop(level, other.consistId)?.line.id === rule.feeder,
  );
  if (!feeder) return;
  const arrival = feeder.arrivals[slot];
  const deadline = r.departure + rule.maxWait;
  const ready = arrival === undefined ? deadline : arrival + rule.transfer;
  return { feeder, slot, arrival, deadline, ready, rule };
}

export function connectionDeparture(s: GameState, r: ScheduledRun) {
  const earliest = Math.max(r.ready, r.departure);
  const connection = passengerConnection(s, r);
  if (!connection) return earliest;
  return Math.max(earliest, Math.min(connection.ready, connection.deadline));
}
