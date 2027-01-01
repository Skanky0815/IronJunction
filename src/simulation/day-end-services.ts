import { rotationOffset } from './linked-rotation';
import { startManual } from './manual-run';
import { operatingRuns } from './operating-runs';
import { resetScheduledRuns } from './scheduled-plan';
import { duties, startDirection } from './level-services';
import { announceExpressGoods } from './express-goods';
import type {
  GameState,
  PassengerTraffic,
  ThroughTraffic,
} from '../shared/types';
import { startTimetable } from './service-program';
import { nextCrossingDue } from './passenger-crossings';
import { offstageAt, travelOf } from './portals';
import { serviceEntry } from './service-portals';
import { consistLength } from './track';
import { trainLabel } from './train-numbers';
import { REGULAR_SERVICES, SERVICE_NAMES } from './train-services';

export { REGULAR_SERVICES };
export type RegularService = (typeof REGULAR_SERVICES)[number];
export function lineService(key: RegularService) {
  return key === 'counterPassenger' ? 'passenger' : key;
}

export function regularLabel(
  s: GameState,
  key: RegularService,
  id = s[key]!.consistId,
) {
  const c = s.consists.find((c) => c.id === id);
  const name =
    key === 'counterPassenger' ? 'Kreuzungspersonenzug' : SERVICE_NAMES[key];
  return trainLabel(c?.train) || name;
}

function resetService(
  s: GameState,
  key: RegularService,
  t: PassengerTraffic | ThroughTraffic,
) {
  const id = t.consistId;
  const c = s.consists.find((c) => c.id === id)!;
  t.direction = startDirection(s, lineService(key), key === 'counterPassenger');
  t.availableAt = s.time;
  t.cooldown = 0;
  t.waitReason = '';
  if ('dwellRemaining' in t) t.dwellRemaining = 0;
  const side = travelOf(t.direction);
  const portal = serviceEntry(s.network, lineService(key), side);
  Object.assign(c, offstageAt(portal, consistLength(s, c)));
  delete c.train;
}

function quietly(s: GameState, action: () => void) {
  const events = [...s.events],
    nextId = s.nextId;
  action();
  s.events = events;
  s.nextId = nextId;
}

function fixedTimetable(s: GameState) {
  const jobs = duties(s).filter((d) => d.kind === 'dispatch');
  return jobs.length > 0 && jobs.every((d) => s[d.service]);
}

export function restartServices(s: GameState) {
  const trips = operatingRuns(s);
  if (trips.some((r) => r.kind === 'slot')) resetScheduledRuns(s);
  for (const trip of trips) {
    if (trip.kind === 'manual') {
      if (s.region) {
        s.region.forestIndex = 0;
        s.guideTimes = {};
      } else startManual(s, trip.guide);
    }
    if (trip.kind === 'dispatch') resetService(s, trip.key, trip.run);
  }
  if (fixedTimetable(s)) quietly(s, () => startTimetable(s));
  for (const p of s.linked?.reliefs ?? [])
    p.nextDue =
      s.passenger!.nextDue + rotationOffset(s, p.consistId, p.interval);
  announceExpressGoods(s);
  if (s.counterPassenger)
    s.counterPassenger.nextDue = nextCrossingDue(s.time, s);
}
