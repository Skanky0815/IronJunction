import { globalId } from '../linked/vehicle-ids';
import { levelData } from '../levels/catalog';
import type { RegionalCall, RegionalTrain } from '../shared/regional-train';
import type { ScheduledRun } from '../shared/scheduled-run';
import type { TravelDirection } from '../shared/types';
import { startStation } from './district';
import { routeFor } from './district-plan';
import { tick } from './engine';
import {
  advanceDistrictRun,
  districtCars,
  extendDistrictRun,
} from './regional-districts';
import { duty, linkedDirection } from './level-services';
import { reportReturnBlock } from './radio';
import { lineDef, lineState, lineStatus } from './line-blocks';
import { networkCalls, regionalExpressPlan } from './network-calls';
import { lineLength, portalNeighbour } from './line-run';
import { prepareLinkedFleet } from './linked-fleet';
import { fixedKey, receivePassages } from './linked-schedule';
import { portalById } from './portals';
import { scheduledPlatform } from './run-intent';
import { nextRun, registerRun } from './scheduled-plan';
import { dayOf } from './service-day';
import { stationTrackFree } from './station-arrival';
import { fitsStationTrack } from './station-limits';
import { consistLength } from './track';
import { entryClear } from './traffic';
import { lineTrainOf, sectionCount } from './virtual-line';

type Stop = 'westhafen' | 'rosenburg';
type End = ReturnType<typeof station>;
export type ExpressRegion = {
  source: End;
  target: End;
  train: RegionalTrain;
  tick: number;
};

function station(id: Stop, direction: TravelDirection) {
  const state = startStation(id, false);
  state.interlockingMode = 'automatic';
  const job = duty(state, 'stop', 'express');
  if (!job) throw Error('D-Zug-Halt fehlt in ' + id);
  registerRun(state, job);
  const run = state.scheduledRuns!.find((r) => r.service === 'express')!;
  const consist = state.consists.find((c) => c.id === run.consistId)!;
  if (direction !== linkedDirection(state, 'express'))
    nextRun(state, consist, run);
  return { id, state, run, consist, exit: run.exit, entry: run.entry };
}

function neighbour(end: End, portal: string) {
  const id = portalNeighbour(portalById(end.state.network, portal));
  if (!id) throw Error('Gegenstelle fehlt in ' + end.id);
  return id;
}

function checkLink(a: End, b: End) {
  const exit = a.run.exit,
    entry = b.run.entry;
  const length = lineLength(a.state.network, exit);
  if (
    neighbour(a, exit) !== b.id ||
    neighbour(b, entry) !== a.id ||
    !length ||
    length !== lineLength(b.state.network, entry) ||
    sectionCount(a.state, exit) !== sectionCount(b.state, entry) ||
    a.run.slot !== b.run.slot ||
    a.run.number !== b.run.number
  )
    throw Error('Unvereinbare D-Zug-Anschlüsse.');
  const p = scheduledPlatform(b.state.network, b.run);
  const tail = p.distance - p.direction * consistLength(a.state, a.consist);
  if (!fitsStationTrack(b.state.network, p.edgeId, p.distance, tail))
    throw Error('D-Zug passt nicht an den Zielbahnsteig.');
}

function call(
  end: End,
  stop: ReturnType<typeof networkCalls>[number],
): RegionalCall {
  const { id, due, arrival, departure } = stop;
  if (id !== end.id || arrival === null || departure === null)
    throw Error('Fehlender D-Zug-Halt.');
  Object.assign(end.run, { due, arrival, departure });
  return { station: id, track: end.run.track, arrival, departure };
}

function timetable(a: End, b: End): RegionalTrain {
  const { number, slot } = a.run;
  const route = routeFor(a.state, 'express', a.consist.id);
  const id = fixedKey('express', route, dayOf(slot), { category: 'D', number });
  const forward = route.calls[0] === a.id;
  const plan = regionalExpressPlan(route, forward);
  const stops = networkCalls(plan, 'express', forward, slot);
  const [origin, first, second, destination] = stops;
  if (
    origin.id !== neighbour(a, a.entry) ||
    destination.id !== neighbour(b, b.exit)
  )
    throw Error('Unpassende Endpunkte des D-Zugs.');
  return {
    id,
    number,
    section: 0,
    vehicles: a.consist.vehicleIds.map((key) => globalId(key, a.id)),
    calls: [
      { station: origin.id, departure: origin.departure! },
      call(a, first),
      call(b, second),
      {
        station: destination.id,
        arrival: destination.arrival!,
      },
    ],
  };
}

function connect(
  end: End,
  partner: Stop,
  train: RegionalTrain,
  inbound: boolean,
) {
  const { state, consist, run } = end;
  const lines = levelData(end.id)
    .links.connections.filter((c) => c.neighbour === partner)
    .map((c) => c.line.id);
  state.linked = {
    partner,
    numberOffset: 0,
    traded: {},
    regional: {
      train,
      lines,
      track: run.track,
      consistId: consist.id,
      direction: inbound ? 'inbound' : 'outbound',
    },
  };
  prepareLinkedFleet(state, partner);
  state.time = train.calls[0].departure!;
  state.paused = false;
}

export function startExpressRegion(
  direction: TravelDirection,
  districts = false,
): ExpressRegion {
  const east = direction === 'east';
  const source = station(east ? 'westhafen' : 'rosenburg', direction);
  const target = station(east ? 'rosenburg' : 'westhafen', direction);
  if (districts) {
    for (const end of [source, target])
      districtCars(end.state, end.consist, east);
  }
  checkLink(source, target);
  const train = timetable(source, target);
  if (districts) {
    extendDistrictRun(train, east);
    train.models = source.consist.vehicleIds.map(
      (id) => source.state.vehicles[id].model,
    );
  }
  connect(source, target.id, train, false);
  connect(target, source.id, train, true);
  if (!source.consist.vehicleIds.length || target.consist.vehicleIds.length)
    throw Error('D-Zug nicht eindeutig zugeordnet.');
  return { source, target, train, tick: 0 };
}

function reception({ source, target, train }: ExpressRegion) {
  const { state, run, consist } = target;
  if (
    train.reservedAt !== undefined ||
    !['boarding', 'departing'].includes(source.run.phase)
  )
    return;
  const name = levelData(target.id).station.name;
  if (!stationTrackFree(state, consist, run.track))
    train.waiting = name + ' · Gleis ' + run.track.toUpperCase() + ' belegt';
  else if (
    !entryClear(state, run.entry) ||
    lineStatus(state, run.entry).state !== 'free'
  )
    train.waiting = name + ' · Einfahrt belegt';
  else delete train.waiting;
}

function handover({ source, target, train }: ExpressRegion) {
  if (train.handedOverAt !== undefined) return;
  const pending = source.state.linked!.pending;
  const passage = pending?.find((p) => p.id === source.id + ':' + train.id);
  if (!passage) return;
  if (
    passage.to !== target.id ||
    passage.vehicles.length !== train.vehicles.length ||
    passage.vehicles.some((v, i) => v.id !== train.vehicles[i])
  )
    throw Error('Abweichende D-Zug-Garnitur bei der Übergabe.');
  receivePassages(target.state, [passage]);
  receivePassages(source.state, [passage]);
  train.handedOverAt = passage.at;
}

function updateBlock(region: ExpressRegion) {
  const { source, target, train } = region;
  if (train.releasedAt !== undefined) return;

  handover(region);
  if (train.handedOverAt === undefined || target.consist.offstage) return;
  const status = lineStatus(target.state, target.entry);
  if (status.consistIds.includes(target.consist.id)) return;
  train.releasedAt = target.state.time;
  reportReturnBlock(source.state, lineDef(source.state.network, source.exit));
}

function recordStop(stop: RegionalCall, r: ScheduledRun) {
  if (r.arrivals[r.slot] !== undefined) stop.arrived ??= r.arrivals[r.slot];
  if (r.actual[r.slot] !== undefined) stop.departed ??= r.actual[r.slot];
}

function updateJourney({ source, target, train }: ExpressRegion) {
  const extended = train.calls.length === 6;
  const [origin, first, second, destination] = extended
    ? train.calls.slice(1)
    : train.calls;
  const incoming = lineTrainOf(source.state, source.consist.id);
  if (incoming?.direction === 'inbound') origin.departed ??= source.state.time;
  if (source.run.number === train.number) recordStop(first, source.run);
  if (target.run.number === train.number) recordStop(second, target.run);
  else destination.arrived ??= target.state.time;
  if (extended) advanceDistrictRun(train, source.state.time);
  train.section = train.calls.reduce(
    (n, c) =>
      n + Number(c.arrived !== undefined) + Number(c.departed !== undefined),
    0,
  );
}

export function advanceExpressRegion(region: ExpressRegion) {
  const { source, target, train } = region;
  if (
    train.calls.at(-1)!.arrived !== undefined ||
    source.state.paused ||
    target.state.paused
  )
    return;
  reception(region);
  tick(source.state);
  const exit = lineState(source.state, source.exit);
  if (exit.accepted.includes(source.consist.id))
    train.reservedAt ??= source.state.time;
  tick(target.state);
  region.tick++;
  updateBlock(region);
  updateJourney(region);
  if (train.calls.at(-1)!.arrived !== undefined)
    source.state.paused = target.state.paused = true;
}
