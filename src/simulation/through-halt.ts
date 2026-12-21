import { expressTrain } from './express-goods';
import { throughPlatform } from './train-goals';
import { trafficWait } from './traffic';
import type { Consist } from '../shared/types';
import {
  expressGoodsAtHalt,
  expressGoodsDeparture,
} from './express-goods-halt';
import { holdForDoors } from './passenger-doors';
import { recordArrival } from './timetable';
import { beginStop } from './passenger-exchange';
import { haltStop, haltsAtPlatform } from './through-routes';
import { who, consistOf, setPhase, type Front, type Run } from './through-run';
import { automaticDispatch } from './dispatcher';
import { stationOf, stationStopAhead } from './station-arrival';

function setPlatform(run: Run) {
  const c = consistOf(run.s, run.t);
  if (c.offstage) return null;
  const marker = stationStopAhead(run.s, c, stationOf(run.s.network));
  return marker?.platform
    ? { edgeId: marker.position.edgeId, distance: marker.position.distance }
    : null;
}

export function haltTarget(run: Run) {
  const planned = haltStop(run.s.network, run.t.direction);
  if (automaticDispatch(run.s))
    return (
      throughPlatform(run.s, consistOf(run.s, run.t), run.service)?.position ??
      planned
    );
  return setPlatform(run) ?? planned;
}

export function heading(run: Run) {
  return haltsAtPlatform(run.s.network, run.service) &&
    run.t.phase !== 'departing'
    ? haltTarget(run)
    : null;
}

function near(front: Front, stop: { edgeId: string; distance: number }) {
  return (
    front.edgeId === stop.edgeId && Math.abs(front.distance - stop.distance) < 1
  );
}

function atSetPlatform(front: Front, run: Run) {
  return run.s.network.stopMarkers.some(
    (m) =>
      m.kind === 'stop' &&
      !!m.platform &&
      m.position.direction === front.direction &&
      near(front, m.position),
  );
}

export function atHalt(front: Front, run: Run) {
  if (!automaticDispatch(run.s) && atSetPlatform(front, run)) return true;
  return near(front, haltTarget(run));
}

export function stopAtPlatform(run: Run, c: Consist) {
  const { s, service, t } = run;
  recordArrival(s, service, c);
  t.departAt = s.time + beginStop(s, c, service);
  setPhase(run, 'boarding');
  c.status = 'Halt am Bahnsteig · Reisende steigen ein und aus';
  if (t === expressTrain(s)) expressGoodsAtHalt(s, t, c);
}

export function boardingDone(run: Run, c: Consist) {
  if (run.t === expressTrain(run.s)) expressGoodsDeparture(run.s, run.t);
  setPhase(run, 'departing');
  c.status = 'Abfahrbereit';
}

export function closeDoors(run: Run, c: Consist) {
  if (run.t.phase === 'departing') holdForDoors(run.s, c);
}

export function platformUnavailable(run: Run, c: Consist) {
  if (
    !haltsAtPlatform(run.s.network, run.service) ||
    run.t.phase === 'departing' ||
    !automaticDispatch(run.s)
  )
    return false;
  const marker = throughPlatform(run.s, c, run.service);
  if (
    marker &&
    c.target === null &&
    c.journey &&
    c.journey.edgeId !== marker.position.edgeId
  )
    delete c.journey;
  if (marker) return false;
  trafficWait(run.s, run.t, who(run), 'Kein passendes Bahnsteiggleis frei.');
  return true;
}
