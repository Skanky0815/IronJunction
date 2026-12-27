import type {
  Consist,
  GameState,
  ServiceId,
  TimetableEntry,
} from '../shared/types';
import { assignTrain, type TravelDirection } from './train-numbers';
import { stateLevel } from '../levels/catalog';
import { jobForConsist } from './level-services';
import { routeFor } from './district-plan';
import { dailyPattern, plannedCall } from './run-plan';
import { settleTrain } from './settlement';
export { lineSeconds } from './run-plan';
import { stampable } from './stamp-state';
import { chargeLateStamp } from './stamp-deadline';

export { stampable };

export const MAX_TIMETABLE_ENTRIES = 120;
export const LATE_THRESHOLD = 600;

export function addEntry(s: GameState, entry: TimetableEntry) {
  s.timetable.entries.push(entry);
  s.timetable.entries = s.timetable.entries.slice(-MAX_TIMETABLE_ENTRIES);
  return entry;
}

export function linkedTrainAt(
  s: GameState,
  service: ServiceId,
  consistId: string,
  due: number,
) {
  if (
    service === 'freight' ||
    !s.linked?.plans?.[consistId] ||
    consistId === s.counterPassenger?.consistId
  )
    return;
  if (routeFor(s, service, consistId).demand) return;
  const level = stateLevel(s)!;
  const job = jobForConsist(level, service, consistId);
  if (job?.kind !== 'dispatch') return;
  return dailyPattern(level, job, routeFor(s, service, consistId), due).find(
    (x) => x.slot === due,
  );
}

export function announceTrain(
  s: GameState,
  service: ServiceId,
  c: Consist,
  direction: TravelDirection,
  due: number,
) {
  const train = assignTrain(s, c, service, direction);
  train.number = linkedTrainAt(s, service, c.id, due)?.number ?? train.number;
  return addEntry(s, {
    service,
    ...train,
    ...plannedCall(s, c, service, direction, due),
    arrival: null,
    departure: null,
    stamped: null,
    stampable: null,
    stampPenalty: null,
  });
}

export function announceDeparture(
  s: GameState,
  service: ServiceId,
  c: Consist,
  direction: TravelDirection,
) {
  const train = assignTrain(s, c, service, direction);
  return addEntry(s, {
    service,
    ...train,
    plannedArrival: null,
    plannedDeparture: null,
    arrival: null,
    departure: null,
    stamped: null,
    stampable: null,
    stampPenalty: null,
  });
}

export function currentEntry(
  s: GameState,
  service: ServiceId,
  c: Pick<Consist, 'train'>,
) {
  return s.timetable.entries.findLast(
    (e) => e.service === service && e.number === c.train?.number,
  );
}

export function recordArrival(s: GameState, service: ServiceId, c: Consist) {
  const entry = currentEntry(s, service, c);
  if (entry && entry.arrival === null) entry.arrival = s.time;
}

export function recordDeparture(s: GameState, service: ServiceId, c: Consist) {
  const entry = currentEntry(s, service, c);
  if (entry && entry.departure === null) entry.departure = s.time;
}

export function nextSlot(due: number, interval: number, time: number) {
  return due + interval * (Math.floor(Math.max(0, time - due) / interval) + 1);
}

export function arrivalDelay(entry: TimetableEntry, time: number) {
  if (entry.plannedArrival === null) return null;
  const actual = entry.arrival ?? time;
  return Math.max(0, actual - entry.plannedArrival);
}

export function departureDelay(entry: TimetableEntry, time: number) {
  if (entry.plannedDeparture === null) return null;
  const actual = entry.departure ?? time;
  return Math.max(0, actual - entry.plannedDeparture);
}

export function stampTrain(s: GameState, service: ServiceId, number: number) {
  const entry = s.timetable.entries.findLast(
    (e) => e.service === service && e.number === number,
  );
  if (!entry) throw Error('Zug nicht im Zugmeldebuch.');
  if (!stampable(s, entry))
    throw Error(
      entry.stamped !== null
        ? 'Der Zug ist bereits gestempelt.'
        : 'Stempeln erst, wenn der Zug die Betriebsstelle verlassen hat.',
    );
  chargeLateStamp(s, entry);
  entry.stamped = s.time;
  settleTrain(s, entry);
}
