import type { Consist, GameState } from '../shared/types';
import { runEnds, operation } from './run-intent';
import { portalById } from './portals';
import { transferExit } from './freight-phases';
import { regularRun } from './operating-runs';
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

export function throughCommitment(s: GameState, c: Consist, portalId: string) {
  const line = portalById(s.network, portalId).lineId;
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
