import { globalId } from '../linked/vehicle-ids';
import type { ForestRun, RegionalTrain } from '../shared/regional-train';
import type { GameState } from '../shared/types';
import type { ScheduledRun } from '../shared/scheduled-run';
import { startStation } from './district';
import { tick } from './engine';
import { duty } from './level-services';
import { lineDef, lineState, lineStatus } from './line-blocks';
import { clearStock, prepareLinkedFleet } from './linked-fleet';
import { receivePassages } from './linked-schedule';
import { reportReturnBlock } from './radio';
import { registerRun } from './scheduled-plan';
import { stationTrackFree } from './station-arrival';
import { entryClear } from './traffic';

function stations() {
  const f = startStation('falkenried');
  const w = startStation('westhafen', false);
  for (const key of ['goods', 'express', 'rapid', 'special'] as const)
    f[key]!.enabled = false;
  registerRun(w, duty(w, 'turn', 'passenger')!);
  for (const [state, partner] of [
    [f, w],
    [w, f],
  ]) {
    state.interlockingMode = 'automatic';
    state.paused = false;
    state.linked = { partner: partner.levelId!, numberOffset: 0, traded: {} };
    prepareLinkedFleet(state, partner.levelId!);
  }
  for (const relief of f.linked!.reliefs ?? []) relief.enabled = false;
  return { f, w };
}

function route(
  f: GameState,
  w: GameState,
  feeder: ScheduledRun,
): RegionalTrain {
  const turn = w.scheduledRuns!.find(
    (r) => !r.counter && r.service === 'passenger',
  )!;
  const c = f.consists.find((c) => c.id === f.passenger!.consistId)!;
  return {
    id: 'Talbahn-' + feeder.slot,
    number: feeder.number,
    section: 0,
    vehicles: c.vehicleIds.map((id) => globalId(id, f.levelId!)),
    calls: [
      { station: 'westhafen', departure: turn.departure, track: turn.track },
      { station: 'falkenried', departure: feeder.due },
      { station: 'lindenau', arrival: feeder.arrival, track: feeder.track },
    ],
  };
}

export function startValley(
  l: GameState,
  feeder: ScheduledRun,
  run: ForestRun,
) {
  const { f, w } = stations();
  const train = route(f, w, feeder);
  run.through = train;
  const passenger = f.passenger!;
  const turn = w.scheduledRuns![0];
  const source = f.consists.find((c) => c.id === passenger.consistId)!;
  const target = l.consists.find((c) => c.id === feeder.consistId)!;
  const exit = f.network.portals.find(
    (p) => p.link.kind === 'virtual' && p.link.neighbourId === l.levelId,
  )!.id;
  linkValley(f, l, train, turn.number + 1, source.id, exit, feeder);
  l.linked!.plans![target.id] = f.linked!.plans![source.id];
  clearStock(l, target);
  l.time = f.time = w.time = passenger.nextDue;
  return { l, f, w, source, target, exit, train, turn, feeder };
}

function linkValley(
  f: GameState,
  l: GameState,
  train: RegionalTrain,
  number: number,
  consistId: string,
  exit: string,
  feeder: ScheduledRun,
) {
  const track = feeder.track;
  f.linked!.valley = {
    partner: l.levelId!,
    train,
    number,
    lines: [exit],
    direction: 'outbound',
    consistId,
    track,
  };
  l.linked!.valley = {
    partner: f.levelId!,
    train,
    number: feeder.number,
    lines: [feeder.entry],
    direction: 'inbound',
    consistId: feeder.consistId,
    track,
  };
}

type Valley = ReturnType<typeof startValley>;

function forward(s: GameState, other: GameState, { train, l }: Valley) {
  const pending = s.linked!.pending;
  if (!pending?.length) return;
  for (const p of pending) {
    const destination = p.to === l.levelId ? l : other;
    if (
      p.to !== destination.levelId ||
      p.vehicles.length !== train.vehicles.length ||
      !train.vehicles.every((id) => p.vehicles.some((v) => v.id === id))
    )
      throw Error('Abweichender Talbahnzug.');
    if (destination === l) {
      p.train.number = train.number;
      train.handedOverAt = p.at;
    }
    receivePassages(destination, [p]);
  }
  receivePassages(s, pending);
}

function stop({ f, l, train, source, target, feeder }: Valley) {
  const p = f.passenger!;
  const call = train.calls[1];
  if (source.train?.number !== f.linked!.valley!.number) return;
  if (p.phase === 'boarding' && call.arrived === undefined) {
    call.arrived = f.time;
    p.dwellRemaining = Math.max(p.dwellRemaining, call.departure! - f.time);
  }
  if (p.phase !== 'departing' || train.reservedAt !== undefined) return;
  if (!stationTrackFree(l, target, feeder.track))
    train.waiting = 'Gleis 1 in Lindenau belegt';
  else if (
    !entryClear(l, feeder.entry) ||
    lineStatus(l, feeder.entry).state !== 'free'
  )
    train.waiting = 'Einfahrt Lindenau belegt';
  else delete train.waiting;
}

export function advanceValley(v: Valley) {
  const { w, f, l, train, turn, source, target, exit, feeder } = v;
  stop(v);
  tick(w);
  forward(w, f, v);
  tick(f);
  forward(f, w, v);
  const [harbour, junction, end] = train.calls;
  harbour.departed ??= turn.actual[turn.slot];
  if (lineState(f, exit).accepted.includes(source.id)) {
    train.reservedAt ??= f.time;
    junction.departed ??= f.time;
  }
  if (train.handedOverAt === undefined || target.offstage) return;
  if (
    train.releasedAt === undefined &&
    !lineStatus(l, feeder.entry).consistIds.includes(target.id)
  ) {
    train.releasedAt = l.time;
    reportReturnBlock(f, lineDef(f.network, exit));
  }
  end.arrived ??= feeder.arrivals[feeder.slot];
}
