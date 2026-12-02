import type {
  Consist,
  GameState,
  ServiceId,
  TimetableEntry,
} from '../shared/types';
import { assignTrain, type TravelDirection } from './train-numbers';
import { serviceLines } from './train-services';

export const MAX_TIMETABLE_ENTRIES = 40;
export const LATE_THRESHOLD = 600;

function addEntry(s: GameState, entry: TimetableEntry) {
  s.timetable.entries.push(entry);
  s.timetable.entries = s.timetable.entries.slice(-MAX_TIMETABLE_ENTRIES);
  return entry;
}

export function announceTrain(
  s: GameState,
  service: ServiceId,
  c: Consist,
  direction: TravelDirection,
  due: number,
) {
  const line = serviceLines[service];
  const train = assignTrain(s, c, service, direction);
  const plannedArrival = due + line.runIn[direction];
  return addEntry(s, {
    service,
    ...train,
    plannedArrival,
    plannedDeparture: line.dwell === null ? null : plannedArrival + line.dwell,
    arrival: null,
    departure: null,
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
