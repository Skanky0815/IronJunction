import { startValley, advanceValley } from './regional-valley';
import { globalId } from '../linked/vehicle-ids';
import { forestTerminus } from '../levels/catalog';
import type { ForestRun, RegionalTrain } from '../shared/regional-train';
import type { GameState } from '../shared/types';
import { stationDefinition } from './world-stations';
import { initializeLevel } from './world';
import { clearStock } from './linked-fleet';
import { receivePassages } from './linked-schedule';
import { scheduledDay } from './scheduled-plan';
import { tick } from './engine';
import { dispatchCommand } from './engine-commands';
import { lineDef, lineState, lineStatus } from './line-blocks';
import { reportReturnBlock } from './radio';
import { stationTrackFree } from './station-arrival';
import { entryClear } from './traffic';
import { passengerConnection } from './passenger-connection';

function terminus() {
  const network = stationDefinition('kleinwalde').network();
  network.stations![0].id = forestTerminus.station.id;
  const state = initializeLevel(
    { ...forestTerminus, network: () => network },
    true,
  );
  dispatchCommand(
    state,
    { type: 'signal', signalId: 'P', enabled: true },
    {
      automatic: true,
      prepared: false,
    },
  );
  return state;
}

function side(state: GameState) {
  const run = state.scheduledRuns!.find((r) => r.consistId === 'wald')!;
  const consist = state.consists.find((c) => c.id === run.consistId)!;
  const plan = consist.vehicleIds.map((id) =>
    structuredClone(state.vehicles[id]),
  );
  return { state, run, consist, plan };
}

type Side = ReturnType<typeof side>;

function linkBlock(
  source: Side,
  target: Side,
  trip: ForestRun,
  number: number,
) {
  const train: RegionalTrain = {
    number,
    id: 'wald-' + number,
    calls: trip.calls,
    section: 0,
    vehicles: trip.vehicles,
  };
  for (const end of [source, target]) {
    end.state.linked!.regional = {
      train,
      consistId: end.consist.id,
      track: end.run.track,
      direction: end === source ? 'outbound' : 'inbound',
      lines: [end === source ? end.run.exit : end.run.entry],
    };
  }
  return { source, target, train, line: source.run.exit };
}

function reserve({ source, target, train }: ReturnType<typeof linkBlock>) {
  if (
    train.reservedAt !== undefined ||
    !['boarding', 'departing'].includes(source.run.phase)
  )
    return;
  const { state, run, consist } = target;
  if (!stationTrackFree(state, consist, run.track))
    train.waiting = 'Zielgleis belegt';
  else if (
    !entryClear(state, run.entry) ||
    lineStatus(state, run.entry).state !== 'free'
  )
    train.waiting = 'Einfahrt belegt';
  else delete train.waiting;
}

function advanceBlock(region: ForestRegion) {
  const { source, target, train, line } = region.block;
  if (train.releasedAt !== undefined) return;
  if (lineState(source.state, line).accepted.includes(source.consist.id))
    train.reservedAt ??= source.state.time;
  if (transfer(source, target, region.run))
    train.handedOverAt = source.state.time;
  if (train.handedOverAt === undefined || target.consist.offstage) return;
  if (
    lineStatus(target.state, target.run.entry).consistIds.includes(
      target.consist.id,
    )
  )
    return;
  train.releasedAt = target.state.time;
  reportReturnBlock(source.state, lineDef(source.state.network, line));
  if (target === region.b)
    region.block = linkBlock(
      target,
      source,
      region.run,
      region.run.returnNumber,
    );
}
function connect(a: Side, b: Side, forestRun: ForestRun) {
  a.state.linked = {
    partner: b.state.levelId!,
    numberOffset: 0,
    traded: {},
    plans: { [a.consist.id]: a.plan },
    forestRun,
  };
  a.state.paused = false;
}

function schedule(a: Side, b: Side) {
  const day = scheduledDay(a.state);
  const c = passengerConnection(a.state, a.run)!;
  const feeder = day.find(
    (r) => r.slot === c.slot && r.consistId === c.feeder.consistId,
  )!;
  const [out, back] = day.filter((r) => r.consistId === a.consist.id);
  if (
    out.number !== b.run.number ||
    out.departure !== b.run.due ||
    back.due !== b.run.departure
  )
    throw Error('Unpassende Wendezeit der Waldbahn.');
  return { out, back, feeder, c };
}

function journey(a: Side, b: Side): ForestRun {
  const { out, back, feeder, c } = schedule(a, b);
  return {
    feeder: {
      number: feeder.number,
      arrival: feeder.arrival,
      transfer: c.rule.transfer,
      deadline: c.deadline,
    },
    number: out.number,
    returnNumber: back.number,
    consist: out.consistId,
    phase: 'Zulauf aus Rosenburg',
    vehicles: a.consist.vehicleIds.map((id) => globalId(id, a.state.levelId!)),
    calls: [
      { station: 'lindenau', arrival: out.arrival, departure: out.departure },
      {
        station: 'kleinwalde',
        arrival: b.run.arrival,
        departure: b.run.departure,
      },
      { station: 'lindenau', arrival: back.arrival, departure: back.departure },
    ],
  };
}

export function startForestRegion(
  state: GameState,
  showTurn: boolean,
  through = false,
) {
  const a = side(state);
  const b = side(terminus());
  const run = journey(a, b);
  const connection = passengerConnection(a.state, a.run)!;
  b.state.speed = 64;
  connect(a, b, run);
  connect(b, a, run);
  clearStock(b.state, b.consist);
  const block = linkBlock(a, b, run, run.number);
  const valley = through
    ? startValley(state, connection.feeder, run)
    : undefined;
  b.state.time = state.time;
  if (valley) state.speed = 64;
  return {
    a,
    b,
    run,
    block,
    connection,
    valley,
    view: showTurn ? b.state : a.state,
    done: false,
  };
}

export type ForestRegion = ReturnType<typeof startForestRegion>;

function transfer(a: Side, b: Side, run: ForestRun) {
  const pending = a.state.linked!.pending;
  if (!pending?.length) return;
  for (const p of pending) {
    const ids = p.vehicles.map((v) => v.id);
    if (
      p.to !== b.state.levelId ||
      ids.length !== run.vehicles.length ||
      new Set(ids).size !== ids.length ||
      !run.vehicles.every((id) => ids.includes(id))
    )
      throw Error('Abweichende Waldbahngarnitur.');
  }
  receivePassages(b.state, pending);
  receivePassages(a.state, pending);
  return true;
}

function record({ a, b, run, connection }: ForestRegion) {
  const [first, turn, last] = run.calls;
  run.feeder.arrived ??= connection.feeder.arrivals[connection.slot];
  const current = a.run.number === run.number ? first : last;
  if (a.run.number === run.number || a.run.number === run.returnNumber) {
    current.arrived ??= a.run.arrivals[a.run.slot];
    current.departed ??= a.run.actual[a.run.slot];
  }
  if (b.run.number === run.number) {
    turn.arrived ??= b.run.arrivals[b.run.slot];
    turn.departed ??= b.run.actual[b.run.slot];
  }
  updatePhase(a, b, run);
}

function updatePhase(a: Side, b: Side, run: ForestRun) {
  const [first, turn, last] = run.calls;
  if (last.arrived !== undefined) run.phase = 'Zurück in Lindenau';
  else if (turn.departed !== undefined && b.run.phase === 'departing')
    run.phase = b.consist.status;
  else if (turn.departed !== undefined)
    run.phase = a.run.waitReason || 'Rückfahrt nach Lindenau';
  else if (b.consist.vehicleIds.length)
    run.phase = b.run.waitReason || b.consist.status;
  else if (first.departed !== undefined) run.phase = 'Fahrt nach Kleinwalde';
  else if (first.arrived !== undefined) run.phase = 'Anschluss in Lindenau';
}

export function advanceForestRegion(region: ForestRegion) {
  const { a, b, run, view } = region;
  if (region.done || view.paused) return;
  if (region.valley) advanceValley(region.valley);
  reserve(region.block);
  tick(a.state);
  tick(b.state);
  advanceBlock(region);
  record(region);
  if (
    run.calls[2].arrived !== undefined &&
    region.block.train.releasedAt !== undefined
  ) {
    region.done = true;
    a.state.paused = b.state.paused = true;
  }
}
