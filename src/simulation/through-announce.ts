import type { Consist, GameState, TravelDirection } from '../shared/types';
import { routeFor } from './district-plan';
import { announceByRadio } from './radio';
import { travelOf } from './portals';
import { announceTrain } from './timetable';
import { throughDestination } from './through-routes';
import type { Run } from './through-run';

export function announceDispatch(
  s: GameState,
  c: Consist,
  service: import('../levels/network/timetable').LineId,
  direction: TravelDirection,
  due: number,
  destination: () => string,
) {
  const entry = announceTrain(s, service, c, direction, due);
  if (routeFor(s, service).variable)
    announceByRadio(
      s,
      c,
      { service, direction },
      { to: destination(), arrival: entry.plannedArrival },
    );
  return entry;
}

export function announce(run: Run, c: Consist) {
  if (c.train) return;
  const { s, service, t } = run;
  const direction = travelOf(t.direction);
  announceDispatch(s, c, service, direction, t.nextDue, () =>
    throughDestination(s, service, t),
  );
}
