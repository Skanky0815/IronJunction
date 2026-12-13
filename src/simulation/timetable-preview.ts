import { lineTrainOf } from './virtual-line';
import { nextCrossingDue, counterTrainNumber } from './passenger-crossings';
import type {
  GameState,
  PassengerTraffic,
  ServiceId,
  ThroughTraffic,
  TrainCategory,
  TravelDirection,
} from '../shared/types';
import { serviceExit } from './service-portals';
import { lineSeconds } from './timetable';
import { neighbourOf } from './neighbours';
import { serviceLines } from './train-services';
import { dayOf, inServiceHours } from './service-day';

export type PlannedTrain = {
  service: ServiceId;
  category: TrainCategory;
  number: number;
  due: number;
  heading: TravelDirection;
  to: string;
  plannedArrival: number;
  plannedDeparture: number | null;
};

type Regular = PassengerTraffic | ThroughTraffic;
type RegularService = 'passenger' | 'express' | 'rapid' | 'goods';
const PREVIEW_HORIZON = 3 * 3600;

function westFirst(t: Regular) {
  const running = t.phase !== 'scheduled';
  return (t.direction === 'westbound') !== running;
}

function plannedRun(
  s: GameState,
  service: RegularService,
  due: number,
  heading: TravelDirection,
): PlannedTrain {
  const line = serviceLines[service];
  const c = s.consists.find((x) => x.id === s[service]?.consistId);
  const plannedArrival =
    due + lineSeconds(s, c, service, heading) + line.runIn[heading];
  return {
    service,
    category: line.category,
    number: 0,
    due,
    heading,
    to: neighbourOf(s.network, serviceExit(s.network, service, heading).lineId)
      .name,
    plannedArrival,
    plannedDeparture: line.dwell === null ? null : plannedArrival + line.dwell,
  };
}

function pending(s: GameState, t: { phase: string }, due: number, k: number) {
  return k > 0 || due > s.time || t.phase !== 'scheduled';
}

function unannounced(s: GameState, run: PlannedTrain) {
  return !s.timetable.entries.some(
    (e) =>
      e.service === run.service &&
      e.plannedArrival !== null &&
      Math.abs(e.plannedArrival - run.plannedArrival) < 1,
  );
}

function announcedNumber(s: GameState, t: Regular, k: number) {
  if (k > 0 || t.phase !== 'scheduled') return 0;
  if (lineTrainOf(s, t.consistId)?.direction === 'outbound') return 0;
  return s.consists.find((c) => c.id === t.consistId)?.train?.number ?? 0;
}

function regularRuns(s: GameState, service: RegularService, until: number) {
  const t = s[service];
  if (!t?.enabled) return [];
  const runs: PlannedTrain[] = [];
  const west = westFirst(t);
  for (let k = 0, due = t.nextDue; due <= until; k++, due += t.interval) {
    if (!inServiceHours(due)) continue;
    const heading = west === (k % 2 === 0) ? 'west' : 'east';
    const run = plannedRun(s, service, due, heading);
    run.number = announcedNumber(s, t, k);
    if (pending(s, t, due, k) || unannounced(s, run)) runs.push(run);
  }
  return runs;
}

function numberRuns(
  s: GameState,
  service: RegularService,
  runs: PlannedTrain[],
) {
  let day = s.trainNumbers.day;
  let count = s.trainNumbers[service];
  for (const run of runs) {
    if (run.number > 0) continue;
    const runDay = Math.floor(run.due / 86400);
    if (runDay !== day) [day, count] = [runDay, 0];
    const west = run.heading === 'west';
    if (west) count++;
    run.number = serviceLines[service].numberBase + 2 * count + (west ? 0 : 1);
  }
  return runs;
}

export function upcomingTrains(
  s: GameState,
  limit = 6,
  until = s.time + PREVIEW_HORIZON,
) {
  return (['passenger', 'express', 'rapid', 'goods'] as const)
    .flatMap((service) =>
      numberRuns(
        s,
        service,
        [
          ...regularRuns(s, service, until),
          ...(service === 'passenger' ? crossingRuns(s, until) : []),
        ].sort((a, b) => a.due - b.due),
      ),
    )
    .sort((a, b) => a.plannedArrival - b.plannedArrival)
    .slice(0, limit);
}

function crossingRuns(s: GameState, until: number) {
  const p = s.counterPassenger;
  if (!p?.enabled) return [];
  const runs: PlannedTrain[] = [];
  for (
    let k = 0, due = p.nextDue;
    due <= until;
    k++, due = nextCrossingDue(due)
  ) {
    if (!pending(s, p, due, k)) continue;
    const run = plannedRun(s, 'passenger', due, 'east');
    runs.push({ ...run, number: counterTrainNumber(due) });
  }
  return runs;
}

function announced(s: GameState, t: PlannedTrain) {
  const today = dayOf(s.time);
  return s.timetable.entries.some((e) => {
    const at = e.plannedArrival ?? e.plannedDeparture ?? e.departure;
    return (
      e.category === t.category &&
      e.number === t.number &&
      (at === null || dayOf(at) === today)
    );
  });
}

export function dayTrains(s: GameState) {
  const endOfDay = (dayOf(s.time) + 1) * 86400 - 1;
  return upcomingTrains(s, Infinity, endOfDay).filter(
    (t) => dayOf(t.plannedArrival) === dayOf(s.time) && !announced(s, t),
  );
}
