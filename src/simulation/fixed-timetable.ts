import { announceExpressGoods } from './express-goods';
import type { GameState, ThroughServiceId } from '../shared/types';
import { configurePassenger } from './passenger';
import { configureThrough } from './through';
import { createWorld } from './world';
import { DAY, dayOf } from './service-day';

const HOUR = 3600;

export const FIXED_TIMETABLE = {
  passenger: { interval: 1800, first: 8.25 * HOUR },
  express: { interval: 9 * HOUR, first: 9.25 * HOUR },
  rapid: { interval: 2 * HOUR, first: 9.75 * HOUR },
  goods: { interval: 2 * HOUR, first: 8.75 * HOUR },
  special: { interval: 2 * HOUR, first: null },
} as const;

const THROUGH: ThroughServiceId[] = ['express', 'rapid', 'goods', 'special'];

export function startTimetable(s: GameState) {
  const day = dayOf(s.time) * DAY;
  const p = FIXED_TIMETABLE.passenger;
  configurePassenger(s, true, p.interval);
  s.passenger!.nextDue = day + p.first;
  for (const service of THROUGH) {
    const plan = FIXED_TIMETABLE[service];
    configureThrough(s, service, true, plan.interval);
    if (plan.first !== null) s[service]!.nextDue = day + plan.first;
  }
}

export function parkShunterInShed(s: GameState) {
  const c = s.consists.find((x) => x.id === 'c1')!;
  c.path = [{ edgeId: 'shed', direction: 1 }];
  c.head = s.network.edges.shed.geometry.length - 20;
  c.status = 'Bereit · Lokschuppen';
}

export function createGame(): GameState {
  const s = createWorld();
  parkShunterInShed(s);
  startTimetable(s);
  announceExpressGoods(s);
  return s;
}
