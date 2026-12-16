import { createWorld } from '../simulation/world';
import { configureThrough } from '../simulation/through';
import {
  formThroughTrain,
  goodsAlternative,
} from '../simulation/through-formation';
import { parkShunterInShed } from '../simulation/fixed-timetable';
import { announceTrain } from '../simulation/timetable';
import { validateSave } from '../persistence/save';

export function dgGameSetup(eastbound = false) {
  const s = createWorld();
  parkShunterInShed(s);
  configureThrough(
    s,
    'goods',
    true,
    7200,
    eastbound ? goodsAlternative : undefined,
  );
  const t = s.goods!;
  const c = s.consists.find((c) => c.id === t.consistId)!;
  const formation = formThroughTrain(s, 'goods', t);
  c.vehicleIds = [t.locomotiveId, ...formation.order];
  t.brakemen = formation.brakemen;
  delete c.offstage;
  c.path = [{ edgeId: 'g1', direction: eastbound ? 1 : -1 }];
  c.head = eastbound ? 400 : 450;
  c.status = 'Dg · 20 Wagen · bereit zur Durchfahrt';
  t.direction = eastbound ? 'eastbound' : 'westbound';
  t.phase = 'passing';
  t.visit = 1;
  t.nextDue = s.time + t.interval;
  announceTrain(s, 'goods', c, eastbound ? 'east' : 'west', s.time - 360);
  s.interlockingMode = 'automatic';
  s.paused = true;
  return validateSave(s);
}
