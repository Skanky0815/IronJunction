import { announceExpressGoods } from './express-goods';
import type {
  GameState,
  PassengerTraffic,
  ServiceId,
  ThroughTraffic,
} from '../shared/types';
import { startTimetable } from './fixed-timetable';
import { nextCrossingDue } from './passenger-crossings';
import { offstageAt, travelOf } from './portals';
import { serviceEntry } from './service-portals';
import { consistLength } from './track';
import { trainLabel } from './train-numbers';
import { SERVICE_NAMES, THROUGH_SERVICES } from './train-services';

export const REGULAR_SERVICES = [
  'passenger',
  'counterPassenger',
  ...THROUGH_SERVICES,
] as const;
export type RegularService = (typeof REGULAR_SERVICES)[number];
const START_DIRECTION: Record<RegularService, PassengerTraffic['direction']> = {
  passenger: 'westbound',
  counterPassenger: 'eastbound',
  express: 'westbound',
  rapid: 'westbound',
  goods: 'westbound',
  special: 'westbound',
};

export function lineService(key: RegularService): ServiceId {
  return key === 'counterPassenger' ? 'passenger' : key;
}

export function regularLabel(s: GameState, key: RegularService) {
  const t = s[key]!;
  const c = s.consists.find((c) => c.id === t.consistId);
  const name =
    key === 'counterPassenger' ? 'Kreuzungspersonenzug' : SERVICE_NAMES[key];
  return trainLabel(c?.train) || name;
}

function resetService(s: GameState, key: RegularService) {
  const t: PassengerTraffic | ThroughTraffic = s[key]!;
  const c = s.consists.find((c) => c.id === t.consistId)!;
  t.direction = START_DIRECTION[key];
  t.availableAt = s.time;
  t.cooldown = 0;
  t.waitReason = '';
  if ('dwellRemaining' in t) t.dwellRemaining = 0;
  if ('crossingPartnerVisit' in t) delete t.crossingPartnerVisit;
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
  return (['passenger', ...THROUGH_SERVICES] as const).every((k) => s[k]);
}

export function restartServices(s: GameState) {
  for (const key of REGULAR_SERVICES) if (s[key]) resetService(s, key);
  if (fixedTimetable(s)) quietly(s, () => startTimetable(s));
  announceExpressGoods(s);
  if (s.counterPassenger) s.counterPassenger.nextDue = nextCrossingDue(s.time);
}
