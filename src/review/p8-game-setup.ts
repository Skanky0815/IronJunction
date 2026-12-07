import { createWorld } from '../simulation/world';
import { configureThrough } from '../simulation/through';
import { parkShunterInShed } from '../simulation/fixed-timetable';
import { announceTrain } from '../simulation/timetable';
import { platformStop } from '../simulation/station-stops';
import { validateSave } from '../persistence/save';
export function p8GameSetup(curve = false) {
  const s = createWorld();
  parkShunterInShed(s);
  configureThrough(s, 'express', true, 7200);
  const t = s.express!,
    c = s.consists.find((c) => c.id === t.consistId)!;
  delete c.offstage;
  c.path = curve
    ? [
        { edgeId: 'de', direction: 1 },
        { edgeId: 'sawLead', direction: 1 },
      ]
    : [{ edgeId: 'g0', direction: 1 }];
  c.head = curve
    ? s.network.edges.de.geometry.length + 120
    : platformStop(s.network, 1).distance - 10;
  c.status = curve
    ? 'P8 mit preußischem D-Zug im Gleisbogen'
    : 'P8 mit preußischem D-Zug am Bahnhof';
  t.direction = 'eastbound';
  t.phase = 'passing';
  t.visit = 1;
  t.nextDue = s.time + t.interval;
  if (curve)
    s.network.switches.find((sw) => sw.nodeId === 'e')!.active = 'sawLead';
  announceTrain(s, 'express', c, 'east', s.time - 240);
  s.interlockingMode = 'automatic';
  s.paused = true;
  return validateSave(s);
}
