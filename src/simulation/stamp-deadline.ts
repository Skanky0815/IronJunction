import type { GameState, TimetableEntry } from '../shared/types';
import { emit } from './engine-events';
import { book } from './ledger';
import { radio } from './radio';
import {
  STAMP_FORGOTTEN,
  STAMP_FORGOTTEN_FINE,
  STAMP_GRACE,
  STAMP_LATE_FINE,
  stampable,
} from './stamp-state';

export { STAMP_FORGOTTEN, STAMP_FORGOTTEN_FINE, STAMP_GRACE, STAMP_LATE_FINE };

const label = (e: TimetableEntry) => `${e.category} ${e.number}`;
const ref = (e: TimetableEntry) =>
  `stempel:${e.service}:${e.number}:${e.stampable}`;

export function openStamp(s: GameState, e: TimetableEntry) {
  if (e.stamped === null && e.stampable === null && stampable(s, e))
    e.stampable = e.departure ?? s.time;
  return e.stampable;
}

export function tickStamping(s: GameState) {
  for (const e of s.timetable.entries) {
    if (openStamp(s, e) === null || e.stamped !== null || e.stampPenalty)
      continue;
    if (s.time - e.stampable! >= STAMP_FORGOTTEN) forgetStamp(s, e);
  }
}

export function forgetOpenStamps(s: GameState) {
  for (const e of s.timetable.entries)
    if (openStamp(s, e) !== null && e.stamped === null && !e.stampPenalty)
      forgetStamp(s, e);
}

export function chargeLateStamp(s: GameState, e: TimetableEntry) {
  if (e.stampPenalty || openStamp(s, e) === null) return;
  if (s.time - e.stampable! <= STAMP_GRACE) return;
  e.stampPenalty = 'late';
  book(
    s,
    'Strafen',
    -STAMP_LATE_FINE,
    `${label(e)} · verspätet abgestempelt`,
    ref(e),
  );
  emit(
    s,
    `${label(e)} verspätet abgestempelt: ${STAMP_LATE_FINE} M Strafe.`,
    'warning',
  );
}

function forgetStamp(s: GameState, e: TimetableEntry) {
  e.stampPenalty = 'forgotten';
  const entry = book(
    s,
    'Strafen',
    -STAMP_FORGOTTEN_FINE,
    `${label(e)} · Abstempeln vergessen`,
    ref(e),
  );
  if (entry) inspectorNotice(s, e);
}

function inspectorNotice(s: GameState, e: TimetableEntry) {
  const facts = `${label(e)} wurde nicht im Zugmeldebuch abgestempelt. Dafür wurden ${STAMP_FORGOTTEN_FINE} M Strafe im Kassenbuch gebucht.`;
  const call = {
    line: { id: 'fine' as const, vars: { facts, code: 'stamp' } },
    role: 'inspector' as const,
    from: 'Albrecht von Hagen · Bahnaufsicht',
    speaker: 'albrecht-von-hagen' as const,
    targets: [],
  };
  radio(s, call, facts, 'warning');
}
