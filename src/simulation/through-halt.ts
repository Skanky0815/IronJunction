import type { Consist } from '../shared/types';
import {
  expressGoodsAtHalt,
  expressGoodsDeparture,
} from './express-goods-halt';
import { holdForDoors, openDoors } from './passenger-doors';
import { recordArrival } from './timetable';
import { serviceLines } from './train-services';
import { haltStop, haltsAtPlatform } from './through-routes';
import { setPhase, type Front, type Run } from './through-run';

export const haltTarget = (run: Run) =>
  haltStop(run.s.network, run.t.direction);

export function heading(run: Run) {
  return haltsAtPlatform(run.service) && run.t.phase !== 'departing'
    ? haltTarget(run)
    : null;
}

export function atHalt(front: Front, run: Run) {
  const stop = haltTarget(run);
  return (
    front.edgeId === stop.edgeId && Math.abs(front.distance - stop.distance) < 1
  );
}

export function stopAtPlatform(run: Run, c: Consist) {
  const { s, service, t } = run;
  recordArrival(s, service, c);
  t.departAt = s.time + (serviceLines[service].dwell ?? 0);
  openDoors(c);
  setPhase(run, 'boarding');
  c.status = 'Halt am Bahnsteig · Reisende steigen ein und aus';
  expressGoodsAtHalt(s, t, c);
}

export function boardingDone(run: Run, c: Consist) {
  if (run.s.time < run.t.departAt) return false;
  expressGoodsDeparture(run.s, run.t);
  setPhase(run, 'departing');
  c.status = 'Abfahrbereit';
  return true;
}

export function closeDoors(run: Run, c: Consist) {
  if (run.t.phase === 'departing') holdForDoors(run.s, c);
}
