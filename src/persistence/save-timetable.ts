import { operatingRuns, runId } from '../simulation/operating-runs';
import { SERVICES } from '../simulation/train-services';
import type { GameState, TimetableEntry } from '../shared/types';
import { validTrainRun } from '../simulation/train-numbers';
import { MAX_TIMETABLE_ENTRIES } from '../simulation/timetable';
import { shape } from './save-shape';

const entryTemplate = {
  service: '',
  number: 0,
  category: '',
  plannedArrival: null,
  plannedDeparture: null,
  arrival: null,
  departure: null,
  stamped: null,
  stampable: null,
};

function validTime(value: number | null, now: number, future = false) {
  return value === null || (value >= 0 && (future || value <= now));
}

function invalidEntry(e: TimetableEntry, s: GameState) {
  const now = s.time;
  return (
    !shape(e, entryTemplate) ||
    !SERVICES.includes(e.service) ||
    !validTrainRun(e, s) ||
    !validTime(e.plannedArrival, now, true) ||
    !validTime(e.plannedDeparture, now, true) ||
    !validTime(e.arrival, now) ||
    !validTime(e.departure, now) ||
    !validTime(e.stamped, now) ||
    !validTime(e.stampable, now) ||
    ![null, 'late', 'forgotten'].includes(e.stampPenalty) ||
    (e.stamped !== null && e.stamped < (e.departure ?? e.arrival ?? Infinity))
  );
}

export function validateTimetable(s: GameState) {
  const t = s.timetable;
  const services = new Set(
    operatingRuns(s)
      .filter((r) => r.kind !== 'manual')
      .map(runId),
  );
  if (
    !t ||
    !Array.isArray(t.entries) ||
    t.entries.length > MAX_TIMETABLE_ENTRIES ||
    (t.precedence !== null && !services.has(t.precedence)) ||
    t.entries.some((e) => invalidEntry(e, s))
  )
    throw Error('Ungültiges Zugmeldebuch.');
}
