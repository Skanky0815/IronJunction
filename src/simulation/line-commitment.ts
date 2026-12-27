import { lineFor } from './train-services';
import { trainCategories } from './train-categories';
import { dwellTime } from './run-plan';
import { canMeetAtStation } from './station-conflicts';
import type { Consist, GameState } from '../shared/types';
import { runEnds, operation } from './run-intent';
import { portalById } from './portals';
import { transferExit } from './freight-phases';
import { levelData, stationKeys } from '../levels/catalog';
import { needsFreightTrack } from './station-arrival';
import { routeFor } from './district-plan';
import { routeJob, visitSeconds } from './network-schedule';
import { regularRun, operatingRuns } from './operating-runs';
import { neighbourOf, trainName } from './neighbours';

import { waitingTrains } from './dispatching';

export function exitLineOf(s: GameState, c: Consist) {
  if (s.freight?.consistId === c.id) return transferExit(s).lineId;
  const trip = regularRun(s, c.id);
  if (!trip) return null;
  if (
    ['turn', 'exchange'].includes(operation(s, trip)) &&
    !['boarding', 'departing'].includes(trip.phase)
  )
    return null;
  return runEnds(s, trip).exit.lineId;
}
function rank(s: GameState, consistId: string) {
  const index = waitingTrains(s).findIndex((t) => t.consistId === consistId);
  return index < 0 ? Infinity : index;
}

function entryLineOf(s: GameState, c: Consist) {
  return c.offstage ? portalById(s.network, c.offstage).lineId : null;
}

function committed(s: GameState, consistId: string) {
  return s.lineBlocks.some((l) =>
    l.trains.some((t) => t.consistId === consistId),
  );
}

function yields(s: GameState, c: Consist, otherId: string) {
  const other = s.consists.find((x) => x.id === otherId);
  if (
    other &&
    exitLineOf(s, other) === entryLineOf(s, c) &&
    canMeetAtStation(s, c, other)
  )
    return false;
  if (!committed(s, c.id)) return true;
  if (!other || exitLineOf(s, other) !== entryLineOf(s, c)) return true;
  return rank(s, otherId) < rank(s, c.id);
}

export function opposingCommitment(s: GameState, c: Consist) {
  const exit = exitLineOf(s, c);
  if (!exit || exit === entryLineOf(s, c)) return null;
  const line = s.lineBlocks.find((l) => l.id === exit);
  const ahead = (line?.trains ?? []).filter(
    (t) =>
      t.direction === 'inbound' &&
      t.consistId !== c.id &&
      yields(s, c, t.consistId),
  );
  if (!ahead.length) return null;
  const names = ahead.map((t) => trainName(s, t.consistId)).join(', ');
  return `Gegenzug ${names} kommt aus ${neighbourOf(s.network, exit).name}.`;
}

function returningTransfer(s: GameState, c: Consist, line: string) {
  const f = s.freight;
  if (!f || f.consistId === c.id || ['waiting', 'complete'].includes(f.phase))
    return false;
  const train = s.consists.find((t) => t.id === f.consistId);
  if (!train || (train.offstage && !committed(s, train.id))) return false;
  return transferExit(s).lineId === line;
}

export function throughCommitment(s: GameState, c: Consist, portalId: string) {
  const line = portalById(s.network, portalId).lineId;
  if (returningTransfer(s, c, line))
    return (
      'Rückfahrt von ' + trainName(s, s.freight!.consistId) + ' hat Vorrang.'
    );
  const other = s.consists.find((train) => {
    if (train.id === c.id || train.offstage) return false;
    const trip = regularRun(s, train.id);
    return (
      !!trip &&
      operation(s, trip) === 'pass' &&
      ['approaching', 'atSignal', 'passing'].includes(trip.phase) &&
      exitLineOf(s, train) === line
    );
  });
  return other
    ? 'Durchfahrt von ' + trainName(s, other.id) + ' hat Vorrang.'
    : null;
}

function turnWindow(
  s: GameState,
  other: Consist,
  trip: Extract<import('./operating-runs').OperatingRun, { kind: 'dispatch' }>,
  remote: import('../shared/district').StationKey,
) {
  const route = routeFor(s, trip.service, other.id);
  if (
    s.time >= trip.run.nextDue + route.interval ||
    routeJob(levelData(remote), trip.service, route)?.kind !== 'turn'
  )
    return false;
  const forward = route.calls.indexOf(remote) > route.calls.indexOf(s.levelId!);
  const seconds = visitSeconds(s, other, trip.service, route, remote, forward);
  return s.time >= trip.run.availableAt + seconds;
}

export function returningTrain(
  s: GameState,
  c: Consist,
  siding: string | null,
) {
  if (!siding || needsFreightTrack(s, siding)) return;
  return expectedReturn(s, c);
}

export function expectedReturn(s: GameState, c: Consist) {
  if (!s.linked || s.interlockingMode !== 'automatic') return;
  const remote = stationKeys.find((id) => id === s.linked?.partner);
  const exit = exitLineOf(s, c);
  if (!remote || !exit) return;
  for (const trip of operatingRuns(s)) {
    if (
      trip.kind !== 'dispatch' ||
      trip.phase !== 'scheduled' ||
      !trip.run.enabled ||
      trip.due > s.time ||
      !s.linked.plans?.[trip.consistId]
    )
      continue;
    const other = s.consists.find((x) => x.id === trip.consistId);
    if (!other?.train || entryLineOf(s, other) !== exit) continue;
    if (turnWindow(s, other, trip, remote)) return trainName(s, other.id);
  }
}

function higherPriorityDue(s: GameState, arriving: Consist, due: number) {
  const rank = trainCategories[lineFor(s, 'passenger').category].rank;
  const line = entryLineOf(s, arriving);
  return operatingRuns(s).some((other) => {
    if (
      other.kind !== 'dispatch' ||
      !other.run.enabled ||
      other.phase !== 'scheduled' ||
      other.due !== due
    )
      return false;
    return (
      trainCategories[lineFor(s, other.service).category].rank < rank &&
      runEnds(s, other).entry.lineId === line
    );
  });
}

export function imminentMeeting(
  s: GameState,
  departing: Consist,
  arriving: Consist,
) {
  if (
    !s.linked?.plans?.[departing.id] ||
    !s.linked.plans[arriving.id] ||
    departing.target !== null ||
    !arriving.offstage
  )
    return false;
  const trip = regularRun(s, arriving.id);
  if (
    trip?.kind !== 'dispatch' ||
    trip.service !== 'passenger' ||
    !trip.run.enabled ||
    trip.phase !== 'scheduled'
  )
    return false;
  const due = trip.due;
  const window = dwellTime(s, trip.service, arriving.id);
  if (!window || due < s.time - window || due > s.time + window) return false;
  return (
    entryLineOf(s, arriving) === exitLineOf(s, departing) &&
    !higherPriorityDue(s, arriving, due) &&
    canMeetAtStation(s, arriving, departing)
  );
}
