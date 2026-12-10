import type { GameState, TimetableEntry } from '../shared/types';

export const STAMP_GRACE = 15 * 60;
export const STAMP_FORGOTTEN = 60 * 60;
export const STAMP_LATE_FINE = 5;
export const STAMP_FORGOTTEN_FINE = 15;

export function stampable(s: GameState, entry: TimetableEntry) {
  if (entry.stamped !== null) return false;
  if (entry.departure !== null) return true;
  return (
    entry.arrival !== null &&
    !s.consists.some(
      (c) =>
        c.train?.number === entry.number && c.train.category === entry.category,
    )
  );
}

export function stampDeadline(s: GameState, entry: TimetableEntry) {
  if (entry.stamped !== null || !stampable(s, entry)) return null;
  return (entry.stampable ?? entry.departure ?? s.time) + STAMP_GRACE;
}
