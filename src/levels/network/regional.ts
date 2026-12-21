import type { TravelDirection } from '../../shared/types';
import type { TimedRoute } from './timetable';
import { localPassenger } from '../stock';

type Line = {
  id: string;
  consist: string;
  track: string;
  head: number;
  route: TimedRoute;
  dwell: number;
  direction: TravelDirection;
};
export function regionalLines(lines: Line[]) {
  const named: Record<string, TimedRoute> = {};
  for (const { id, route } of lines) {
    if (Object.hasOwn(named, id)) throw Error('Doppelte Linie ' + id);
    named[id] = route;
  }
  return {
    named,
    trains: lines.map(localPassenger),
    duties: lines.map(({ id, consist, track, dwell, direction }) => ({
      kind: 'stop' as const,
      service: 'passenger' as const,
      west: track,
      east: track,
      dwell,
      line: { id, consist, direction },
    })),
  };
}
