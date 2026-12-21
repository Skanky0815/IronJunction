import { stateLevel, type LevelData } from '../levels/catalog';
import type { GameState, TravelDirection } from '../shared/types';
import {
  namedDuty,
  jobForConsist,
  type Duty,
  type LineId,
} from './level-services';
import { connectionForService } from '../levels/network/connections';
import { adjacentStops } from '../levels/network/timetable';
import { opposite } from './service-portals';

type Stop = Extract<Duty, { kind: 'stop' }>;
type Named = NonNullable<Stop['line']>;
export type NamedStop = Stop & {
  line: Named & { route: import('../levels/network/timetable').TimedRoute };
};
export function jobRoute(level: LevelData, job: Duty) {
  return timetableRoute(
    level,
    job.kind === 'manual' ? 'manual' : job.service,
    job.kind === 'stop' ? job.line?.id : undefined,
  );
}
export function timetableRoute(
  level: LevelData,
  service: LineId | 'manual',
  id?: string,
) {
  return id ? level.timetable.named?.[id] : level.timetable[service];
}
export function resolveStop(
  level: LevelData,
  job: Stop,
): NamedStop | undefined {
  if (!job.line) return;
  const route = timetableRoute(level, job.service, job.line.id);
  if (
    !route ||
    !('interval' in route) ||
    route.first === null ||
    route.numberBase === undefined ||
    route.variable
  )
    throw Error('Fehlende Linie ' + job.line.id);
  return {
    ...job,
    line: { ...job.line, route: route as NamedStop['line']['route'] },
  };
}
export function namedStop(level: LevelData | undefined, consistId?: string) {
  if (!level || !consistId) return;
  const job = namedDuty(level, consistId);
  if (job) return resolveStop(level, job);
}
export function serviceRoute(
  level: LevelData | undefined,
  service: LineId,
  consistId?: string,
) {
  if (!level) return;
  const job = jobForConsist(level, service, consistId);
  if (job?.kind === 'stop' && job.line)
    return resolveStop(level, job)!.line.route;
  return level.timetable[service];
}
export function lineStop(s: GameState, consistId?: string) {
  return namedStop(stateLevel(s), consistId);
}
export function lineEnds(
  level: LevelData,
  stop: NamedStop,
  direction: TravelDirection,
) {
  const { previous, next } = adjacentStops(stop.line.route, level.id);
  const forward = direction === stop.line.direction;
  const entry = connectionForService(
    level.links,
    { neighbour: forward ? previous : next },
    'inbound',
    stop.service,
  );
  const exit = connectionForService(
    level.links,
    { neighbour: forward ? next : previous },
    'outbound',
    stop.service,
  );
  if (
    !entry ||
    !exit ||
    entry.side !== opposite(direction) ||
    exit.side !== direction
  )
    throw Error('Fehlender Anschluss der Linie ' + stop.line.id);
  return { entry: entry.line.id, exit: exit.line.id, track: stop[direction] };
}

export function lineJob(level: LevelData, service: LineId, id?: string) {
  return level.duties.find(
    (d) =>
      d.kind !== 'manual' &&
      d.service === service &&
      (d.kind === 'stop' ? d.line?.id === id : !id),
  );
}
