import type { LevelData } from '../levels/catalog';
import type { GameState, Network } from '../shared/types';
import { jobRoute } from './line-plan';
import { portalById } from './portals';
import { portalStart } from './station-routes';
import { routeTo, consistLength } from './track';
import { adjacentStops } from '../levels/network/timetable';
import type { Duty } from './level-services';
import { dailyPattern } from './run-plan';
import { checkTiming } from './district-plan';
import { DAY } from './service-day';
import { sectionTimes } from './network-calls';

function checkHalt(n: Network, track: string, entry?: string, length = 0) {
  const markers = n.stopMarkers.filter(
    (m) => m.platform && m.position.edgeId === track,
  );
  if (!markers.length) throw Error('Fehlende Halttafel ' + track);
  if (length > n.edges[track].geometry.length)
    throw Error('Zug zu lang für ' + track);
  const portals = entry ? [portalById(n, entry)] : n.portals;
  if (
    !portals.some((p) =>
      markers.some((m) =>
        routeTo(n, portalStart(p), track, m.position.distance, 'all'),
      ),
    )
  )
    throw Error('Unerreichbarer Bahnsteig ' + track);
}
function capacity(s: GameState, id: string) {
  const train = s.consists.find(
    (c) => c.id === id || c.vehicleIds.includes(id),
  );
  if (!train) throw Error('Fehlende Garnitur ' + id);
  return consistLength(s, train);
}
function checkJob(s: GameState, job: Duty) {
  const n = s.network;
  if (job.kind === 'manual')
    checkHalt(
      n,
      job.guide.platform,
      job.guide.portal,
      capacity(s, job.guide.engine),
    );
  if (job.kind === 'turn') {
    checkHalt(n, job.track, undefined, capacity(s, job.consist));
    for (const edge of [job.loop.via, job.loop.head[0], job.loop.neck[0]])
      if (!n.edges[edge]) throw Error('Ungültiger Lokumlauf ' + edge);
  }

  if (job.kind === 'exchange') {
    const { drop, arrival, pickup, neck } = job.yard;
    for (const edge of [drop, arrival, pickup, neck])
      if (!n.edges[edge]) throw Error('Fehlendes Übergabegleis ' + edge);
  }
}

function identifiers(level: LevelData) {
  const lines = new Set<string>(),
    trains = new Set<string>(),
    defaults = new Set<string>();
  for (const job of level.duties) {
    if (job.kind === 'stop' && job.line) {
      const { id, consist } = job.line;
      if (!id || lines.has(id)) throw Error('Doppelte Linie ' + id);
      if (!consist || trains.has(consist))
        throw Error('Doppelter Linienzug ' + consist);
      lines.add(id);
      trains.add(consist);
    } else {
      const key = job.kind === 'manual' ? 'manual' : job.service;
      if (defaults.has(key)) throw Error('Doppelter Dienst ' + key);
      defaults.add(key);
    }
  }
  for (const id of Object.keys(level.timetable.named ?? {}))
    if (!lines.has(id)) throw Error('Linie ohne Dienst ' + id);
}
function jobNumbers(level: LevelData, job: Duty) {
  const route = jobRoute(level, job);
  if (!route) throw Error('Fehlender Zuglauf ' + level.id);
  adjacentStops(route, level.id);
  if ('arrival' in route) return checkGuide(route);
  if (job.kind === 'manual') throw Error('Fehlende Richtzeiten');
  checkTiming(route, job.service);
  if (route.demand && (job.kind === 'turn' || job.service === 'passenger'))
    throw Error('Bedarfstrasse nur für Güterverkehr');
  if (route.reference && !route.calls.includes(route.reference))
    throw Error('Ungültiger Fahrplanbezug');
  if (job.kind === 'stop' && !(job.dwell >= 0 && job.dwell < route.interval))
    throw Error('Ungültige Trasse ' + job.service);
  if (job.kind === 'turn' && (!Number.isInteger(job.slots) || job.slots < 1))
    throw Error('Ungültige Wendetrasse');
  if (route.sections) sectionTimes(route);
  return dailyPattern(level, job, route).map(
    (r) => r.category + ' ' + r.number,
  );
}
export function checkDuties(level: LevelData, s: GameState) {
  identifiers(level);
  validateVirtual(level);
  const numbers = new Set<string>();
  for (const job of level.duties) {
    for (const key of jobNumbers(level, job)) {
      if (numbers.has(key)) throw Error('Doppelte Zugnummer ' + key);
      numbers.add(key);
    }
    checkJob(s, job);
  }
  for (const service of level.counter?.services ?? []) {
    const key = level.stock.lines.passenger?.category + ' ' + service.number;
    if (numbers.has(key)) throw Error('Doppelte Zugnummer ' + key);
    numbers.add(key);
  }
}
function checkGuide(route: { arrival: number; departure: number }) {
  if (!(
    route.arrival >= 0 &&
    route.departure >= route.arrival &&
    route.departure < DAY
  ))
    throw Error('Ungültige Richtzeiten');
  return [];
}

function validateVirtual(level: LevelData) {
  const { tracks, dwell, reserves } = level.neighbour;
  if (
    !Number.isInteger(tracks) ||
    tracks < 1 ||
    !Number.isFinite(dwell) ||
    dwell < 0
  )
    throw Error('Ungültige Gegenstelle ' + level.id);
  for (const cars of Object.values(reserves ?? {}))
    for (const car of cars)
      if (!level.yard?.tracks.some((t) => t.id === car.track))
        throw Error('Fehlendes Reservegleis ' + car.track);
}
