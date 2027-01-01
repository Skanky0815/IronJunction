import { manualService } from '../levels/regions/operation';
import type { Route } from '../levels/network/timetable';
import { dailySlots } from './district-plan';
import type { Duty } from './level-services';
import type {
  Consist,
  GameState,
  Network,
  ServiceId,
  TravelDirection,
} from '../shared/types';
import { networkLevel, stateLevel, type LevelData } from '../levels/catalog';
import { lineJob, serviceRoute } from './line-plan';
import { portalById } from './portals';
import { lineFor, networkLine } from './train-services';
import { serviceEntry, opposite } from './service-portals';
import { lineRun, inboundRun } from './line-run';
import type { Connection } from '../levels/network/rail-network';
import { lineConnection } from './world-portals';
import { dayOf, DAY } from './service-day';
import { jobForConsist, type Guide, type LineId } from './level-services';

function stationCall(network: Network, service: ServiceId, consistId?: string) {
  const level = networkLevel(network);
  const job =
    level && service !== 'freight'
      ? (jobForConsist(level, service, consistId) ??
        (service === 'passenger'
          ? level.duties.find((d) => d.kind === 'manual')
          : undefined))
      : undefined;
  if (
    !job &&
    level?.duties.some((d) => d.kind === 'stop' && d.service === service)
  )
    return { halt: true, dwell: null };
  if (job?.kind === 'manual') {
    const times = level?.timetable.manual ?? job.guide;
    return { halt: true, dwell: times.departure - times.arrival };
  }
  if (job?.kind === 'turn' || job?.kind === 'stop')
    return { halt: true, dwell: job.dwell };
  const dwell = networkLine(network, service).dwell;
  return { halt: job?.kind !== 'exchange' && (dwell ?? 0) > 0, dwell };
}
export function platformHalt(
  network: Network,
  service: ServiceId,
  consistId?: string,
) {
  return stationCall(network, service, consistId).halt;
}
export function dwellTime(
  s: GameState,
  service: ServiceId,
  consistId?: string,
) {
  return stationCall(s.network, service, consistId).dwell;
}
export function callTiming(
  level: LevelData,
  service: LineId,
  direction: TravelDirection,
  lineId?: string,
) {
  const job = lineJob(level, service, lineId);
  const line = level.stock.lines[service];
  if (!line || !job || job.kind === 'manual')
    throw Error('Fehlender Fahrplanhalt: ' + level.id + ' · ' + service);
  if (job.kind === 'dispatch')
    return { runIn: line.runIn[direction], dwell: line.dwell ?? 0 };
  if (!level.timing) throw Error('Fehlende Einfahrzeit: ' + level.id);
  if (job.kind === 'exchange')
    return {
      runIn: level.timing.goods,
      dwell: job.yard.dwell[direction === job.yard.dropDirection ? 0 : 1],
    };
  return { runIn: level.timing.approach, dwell: job.dwell };
}
export function stopTimes(arrival: number, dwell: number | null) {
  return {
    plannedArrival: arrival,
    plannedDeparture: dwell === null ? null : arrival + dwell,
  };
}
import { terminalPair } from './passenger-plan';
export function guideTimes(s: GameState, guide: Guide) {
  if (manualService(s)) {
    const { inbound, outbound } = terminalPair(s);
    return {
      plannedArrival: inbound.calls.at(-1)!.arrival!,
      plannedDeparture: outbound.slot,
    };
  }
  const times = stateLevel(s)?.timetable.manual ?? guide;
  return stopTimes(
    dayOf(s.time) * DAY + times.arrival,
    times.departure - times.arrival,
  );
}
export function plannedSection(
  s: GameState,
  c: Consist,
  level: LevelData,
  service: LineId,
  entry: Connection,
  route = level.timetable[service],
) {
  const timing = route?.runningTimes?.[level.id]?.[entry.neighbour];
  const meters = entry.segment.meters;
  if (!timing) return lineRun(s, c, meters, false).seconds;
  if (!(
    timing.meters > 0 &&
    timing.seconds > 0 &&
    Number.isFinite(timing.meters + timing.seconds)
  ))
    throw Error('Ungültige Sollfahrzeit für ' + service);
  return Math.ceil((meters * timing.seconds) / timing.meters);
}
export function lineSeconds(
  s: GameState,
  c: Consist | undefined,
  service: ServiceId,
  direction: TravelDirection,
  entryId?: string,
) {
  if (!c) return 0;
  const portal = entryId
    ? portalById(s.network, entryId)
    : serviceEntry(s.network, service, direction);
  const level = networkLevel(s.network);
  const entry = lineConnection(s.network, portal);
  if (level && entry && service !== 'freight')
    return plannedSection(
      s,
      c,
      level,
      service,
      entry,
      serviceRoute(level, service, c.id),
    );
  return inboundRun(s, c, portal.id).seconds;
}
export function plannedCall(
  s: GameState,
  c: Consist | undefined,
  service: ServiceId,
  direction: TravelDirection,
  due: number,
) {
  const travel =
    lineSeconds(s, c, service, direction) +
    lineFor(s, service).runIn[direction];
  const dwell = dwellTime(s, service, c?.id);
  const call = linkedCall(true, due, travel, dwell ?? 0);
  return {
    plannedArrival: call.arrival,
    plannedDeparture: dwell === null ? null : call.departure,
  };
}
export function sequenceNumber(
  base: number,
  count: number,
  direction: TravelDirection,
) {
  return base + 2 * count + (direction === 'east' ? 1 : 0);
}
export function runNumber(
  s: GameState,
  service: ServiceId,
  count: number,
  direction: TravelDirection,
  consistId?: string,
) {
  const route =
    service === 'freight'
      ? undefined
      : serviceRoute(stateLevel(s), service, consistId);
  const base = route?.numberBase ?? lineFor(s, service).numberBase;
  return sequenceNumber(base, count, direction);
}

export function alternatingDirection(first: TravelDirection, index: number) {
  return index % 2 === 0 ? first : opposite(first);
}

export function nextCount(count: number, direction: TravelDirection) {
  return count + (direction === 'west' ? 1 : 0);
}

export function linkedCall(
  fromReference: boolean,
  anchor: number,
  travel: number,
  dwell: number,
) {
  const due = fromReference ? anchor : anchor - travel;
  const arrival = fromReference ? anchor + travel : anchor;
  const { plannedDeparture } = stopTimes(arrival, dwell);
  return { due, arrival, departure: plannedDeparture! };
}

export function dailyPattern(
  level: LevelData,
  job: Exclude<Duty, { kind: 'manual' }>,
  route: Route,
  time = 0,
) {
  const service = job.service;
  const line = level.stock.lines[service];
  if (!line) throw Error('Fehlender Fahrzeugplan für ' + service);
  const direction = firstHeading(level, job);
  const base = route.numberBase ?? line.numberBase;
  if (!Number.isInteger(base))
    throw Error('Ungültige Zugnummer für ' + service);
  const first = sequenceNumber(base, nextCount(0, direction), direction);
  if (route.first === null) return [];
  return Array.from(
    dailySlots(dayOf(time) * DAY + route.first, route.interval),
    (slot, index) => ({
      slot,
      forward: index % 2 === 0,
      number: first + index,
      category: line.category,
    }),
  );
}

export function firstHeading(
  level: LevelData,
  job: Exclude<Duty, { kind: 'manual' }>,
) {
  const service = job.service;
  const direction =
    job.kind === 'dispatch'
      ? job.direction === 'eastbound'
        ? 'east'
        : 'west'
      : ((job.kind === 'stop' ? job.line?.direction : undefined) ??
        level.timing?.directions?.[service] ??
        level.timing?.direction);
  if (!direction)
    throw Error('Fehlende Fahrtrichtung in ' + level.station.name);
  return direction;
}
