import { expressPlatform } from './train-goals';
import { trafficWait } from './traffic';
import type { Consist } from '../shared/types';
import {
  expressGoodsAtHalt,
  expressGoodsDeparture,
} from './express-goods-halt';
import { holdForDoors, openDoors } from './passenger-doors';
import { recordArrival } from './timetable';
import { serviceLines } from './train-services';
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
    return expressPlatform(run.s, consistOf(run.s, run.t))?.position ?? planned;
  return setPlatform(run) ?? planned;
}

export function heading(run: Run) {
  return haltsAtPlatform(run.service) && run.t.phase !== 'departing'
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

export function platformUnavailable(run: Run, c: Consist) {
  if (
    !haltsAtPlatform(run.service) ||
    run.t.phase === 'departing' ||
    !automaticDispatch(run.s)
  )
    return false;
  const marker = expressPlatform(run.s, c);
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
