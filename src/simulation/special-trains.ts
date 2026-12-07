import type { GameState, ThroughTraffic } from '../shared/types';
import { variantHash } from './vehicle-variants';
import { dailySeed } from './service-day';

export const SPECIAL_LEAD = 900;
export const SPECIAL_INTERVALS = [3600, 7200];

export function specialGap(s: GameState, t: ThroughTraffic) {
  const h = variantHash(
    `sonderzug-${t.visit}`,
    dailySeed(s.seed, s.time),
    'abstand',
  );
  return Math.max(SPECIAL_LEAD, Math.round(t.interval * (0.5 + h)));
}

export function specialAnnounceAt(t: ThroughTraffic) {
  return t.nextDue - SPECIAL_LEAD;
}

export function clock(seconds: number) {
  const minutes = Math.floor(seconds / 60) % 1440;
  const hh = String(Math.floor(minutes / 60)).padStart(2, '0');
  const mm = String(minutes % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}
