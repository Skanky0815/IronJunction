import { staffCall } from './level-voices';
import type { GameState, TimetableEntry } from '../shared/types';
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
  const earlier = s.timetable.entries.filter(
    (x) => x !== e && x.stampPenalty === 'late',
  );
  inspectorNotice(
    s,
    `${label(e)} zu spät abgestempelt: ${STAMP_LATE_FINE} M Strafe.`,
    { code: 'stamp-late', turn: String(earlier.length) },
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
  if (!entry) return;
  inspectorNotice(
    s,
    `${label(e)} wurde nicht im Zugmeldebuch abgestempelt. Dafür wurden ${STAMP_FORGOTTEN_FINE} M Strafe im Kassenbuch gebucht.`,
    { code: 'stamp' },
  );
}

function inspectorNotice(
  s: GameState,
  facts: string,
  tone: { code: string; turn?: string },
) {
  const call = {
    line: { id: 'fine' as const, vars: { facts, ...tone } },
    role: 'inspector' as const,
    ...staffCall(s, 'inspector'),
    targets: [],
  };
  radio(s, call, facts, 'warning');
}
