import type { Consist } from '../shared/types';
import { announceByRadio } from './radio';
import { travelOf } from './portals';
import { announceTrain } from './timetable';
import { throughDestination } from './through-routes';
import type { Run } from './through-run';

export function announce(run: Run, c: Consist) {
  if (c.train) return;
  const { s, service, t } = run;
  const direction = travelOf(t.direction);
  const entry = announceTrain(s, service, c, direction, t.nextDue);
  if (service !== 'special') return;
  announceByRadio(
    s,
    c,
    { service, direction },
    { to: throughDestination(s, service, t), arrival: entry.plannedArrival },
  );
}
