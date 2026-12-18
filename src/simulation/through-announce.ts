import { DG_CORE } from './westhafen-goods';
import type { ThroughServiceId, ThroughTraffic } from '../shared/types';
import { throughNames } from './through-run';
import { SPECIAL_LEAD } from './special-trains';
import { locomotiveShort } from './locomotive-classes';
import type { Consist, GameState } from '../shared/types';
import { announceByRadio } from './radio';
import { travelOf } from './portals';
import { announceTrain } from './timetable';
import { throughDestination } from './through-routes';
import type { Run } from './through-run';

export function announce(run: Run, c: Consist) {
  if (c.train) return;
  const { s, service, t } = run;
  if (
    s.district &&
    service === 'goods' &&
    t.direction === 'westbound' &&
    !c.train &&
    t.visit
  )
    for (const id of c.vehicleIds.slice(DG_CORE))
      Object.assign(s.vehicles[id], { cargo: 'Leer', load: 0 });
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

export function scheduleMessage(
  s: GameState,
  service: ThroughServiceId,
  t: ThroughTraffic,
) {
  const name = `${throughNames[service]} mit ${locomotiveShort(s.vehicles[t.locomotiveId])}`;
  if (!t.enabled) return `${name}: weitere Fahrten ausgesetzt.`;
  if (service === 'special')
    return `${name}: Sonderzüge im Mittel alle ${t.interval / 60} Betriebsminuten, Ankündigung ${SPECIAL_LEAD / 60} min vorher.`;
  return `${name}: Takt ${t.interval / 60} Betriebsminuten.`;
}
