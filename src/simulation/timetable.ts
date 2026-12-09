import type {
  Consist,
  GameState,
  ServiceId,
  TimetableEntry,
} from '../shared/types';
import { assignTrain, type TravelDirection } from './train-numbers';
import { serviceLines } from './train-services';
import { settleTrain } from './settlement';
import { inboundRun } from './line-run';
import { serviceEntry } from './service-portals';

export function lineSeconds(
  s: GameState,
  c: Consist | undefined,
  service: ServiceId,
  direction: TravelDirection,
) {
  if (!c) return 0;
  return inboundRun(s, c, serviceEntry(s.network, service, direction).id)
    .seconds;
}

export const MAX_TIMETABLE_ENTRIES = 40;
export const LATE_THRESHOLD = 600;

export function addEntry(s: GameState, entry: TimetableEntry) {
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
  const plannedArrival =
    due + lineSeconds(s, c, service, direction) + line.runIn[direction];
  return addEntry(s, {
    service,
    ...train,
    plannedArrival,
    plannedDeparture: line.dwell === null ? null : plannedArrival + line.dwell,
    arrival: null,
    departure: null,
    stamped: null,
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
  entry.stamped = s.time;
  settleTrain(s, entry);
}
