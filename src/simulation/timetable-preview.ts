import { linkedTrainAt } from './timetable';
import { nextRotation } from './linked-rotation';
import { travelOf } from './portals';
import { dailySlots, routeFor } from './district-plan';
import { duties } from './level-services';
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
import {
  alternatingDirection,
  nextCount,
  plannedCall,
  runNumber,
} from './run-plan';
import { neighbourOf } from './neighbours';
import { lineFor } from './train-services';
import { dayOf } from './service-day';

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
type RegularService = import('../levels/network/timetable').LineId;
const PREVIEW_HORIZON = 3 * 3600;

function plannedRun(
  s: GameState,
  service: RegularService,
  due: number,
  heading: TravelDirection,
  consistId = s[service]?.consistId,
): PlannedTrain {
  const line = lineFor(s, service);
  const c = s.consists.find((x) => x.id === consistId);
  return {
    service,
    category: line.category,
    number: 0,
    due,
    heading,
    to: neighbourOf(s.network, serviceExit(s.network, service, heading).lineId)
      .name,
    ...plannedCall(s, c, service, heading, due),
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
  const others = service === 'passenger' ? (s.linked?.reliefs ?? []) : [];
  return [t, ...others].flatMap((train) =>
    previewRuns(s, service, train, until),
  );
}

function previewRuns(
  s: GameState,
  service: RegularService,
  t: Regular,
  until: number,
) {
  const runs: PlannedTrain[] = [];
  if (!t.enabled) return runs;
  const offset = t.phase === 'scheduled' ? 0 : 1;
  let next = t.nextDue;
  for (const due of dailySlots(t.nextDue, t.interval, until)) {
    if (due < next) continue;
    const k = Math.round((due - t.nextDue) / t.interval);
    const heading = alternatingDirection(travelOf(t.direction), k + offset);
    const run = plannedRun(s, service, due, heading, t.consistId);
    run.number =
      linkedTrainAt(s, service, t.consistId, due)?.number ??
      announcedNumber(s, t, k);
    if (pending(s, t, due, k) || unannounced(s, run)) runs.push(run);
    next =
      nextRotation(s, { consistId: t.consistId, nextDue: due }) ??
      due + t.interval;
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
    count = nextCount(count, run.heading);
    run.number = runNumber(s, service, count, run.heading);
  }
  return runs;
}

export function upcomingTrains(
  s: GameState,
  limit = 6,
  until = s.time + PREVIEW_HORIZON,
) {
  return duties(s)
    .flatMap((d) =>
      d.kind === 'dispatch' &&
      !routeFor(s, d.service).variable &&
      !routeFor(s, d.service).demand
        ? [d.service]
        : [],
    )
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
    k++, due = nextCrossingDue(due, s)
  ) {
    if (!pending(s, p, due, k)) continue;
    const run = plannedRun(
      s,
      'passenger',
      due,
      travelOf(p.direction),
      p.consistId,
    );
    runs.push({ ...run, number: counterTrainNumber(due, s) });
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
