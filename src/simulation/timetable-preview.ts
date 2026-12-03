import type {
  GameState,
  PassengerTraffic,
  ServiceId,
  ThroughTraffic,
  TrainCategory,
} from '../shared/types';
import { serviceLines } from './train-services';

export type PlannedTrain = {
  service: ServiceId;
  category: TrainCategory;
  number: number;
  due: number;
  to: 'Westhafen' | 'Lindenau';
  plannedArrival: number;
  plannedDeparture: number | null;
};

type Regular = PassengerTraffic | ThroughTraffic;
type RegularService = 'passenger' | 'express' | 'goods';
const PREVIEW_HORIZON = 3 * 3600;

function westFirst(t: Regular) {
  const running = t.phase !== 'scheduled';
  return (t.direction === 'westbound') !== running;
}

function plannedRun(
  service: RegularService,
  due: number,
  west: boolean,
): PlannedTrain {
  const line = serviceLines[service];
  const plannedArrival = due + line.runIn[west ? 'west' : 'east'];
  return {
    service,
    category: line.category,
    number: 0,
    due,
    to: west ? 'Westhafen' : 'Lindenau',
    plannedArrival,
    plannedDeparture: line.dwell === null ? null : plannedArrival + line.dwell,
  };
}

function regularRuns(s: GameState, service: RegularService, until: number) {
  const t = s[service];
  if (!t?.enabled) return [];
  const runs: PlannedTrain[] = [];
  const west = westFirst(t);
  for (let k = 0, due = t.nextDue; due <= until; k++, due += t.interval)
    if (due > s.time)
      runs.push(plannedRun(service, due, west === (k % 2 === 0)));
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
    const runDay = Math.floor(run.due / 86400);
    if (runDay !== day) [day, count] = [runDay, 0];
    const west = run.to === 'Westhafen';
    if (west) count++;
    run.number = serviceLines[service].numberBase + 2 * count + (west ? 0 : 1);
  }
  return runs;
}

export function upcomingTrains(s: GameState, limit = 6) {
  const until = s.time + PREVIEW_HORIZON;
  return (['passenger', 'express', 'goods'] as const)
    .flatMap((service) =>
      numberRuns(s, service, regularRuns(s, service, until)),
    )
    .sort((a, b) => a.plannedArrival - b.plannedArrival)
    .slice(0, limit);
}
