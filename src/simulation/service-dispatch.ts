import { blockConflict } from './block-form-a';
import type { GameState, LineBlockState } from '../shared/types';
import { KW_LINE, kleinwaldeDeparture } from './kleinwalde-line';
import { exitLineOf } from './line-commitment';
import { THROUGH_SERVICES } from './train-services';
import { acceptTrain, neighbourOf, neighbourRefusal } from './neighbours';
import { virtualConflict } from './virtual-line-dispatch';
import { emit } from './engine-events';

export function departures(s: GameState, lineId: string) {
  if (lineId === KW_LINE) return kleinwaldeDeparture(s);
  const freight = s.freight;
  const runs = [
    ...(s.westhafenRuns ?? []),
    s.passenger,
    s.counterPassenger,
    ...THROUGH_SERVICES.map((id) => s[id]),
    freight && ['pwLeaving', 'departing'].includes(freight.phase)
      ? freight
      : undefined,
  ];
  return runs.flatMap((run) => departure(s, lineId, run));
}

function departure(
  s: GameState,
  lineId: string,
  run?: { consistId: string; visit: number },
) {
  if (!run) return [];
  const c = s.consists.find((c) => c.id === run.consistId);
  return c && !c.offstage && exitLineOf(s, c) === lineId
    ? [{ lineId, consistId: c.id, visit: run.visit }]
    : [];
}

export function serviceHold(s: GameState, line: LineBlockState, id: string) {
  if (
    s.interlockingMode !== 'manual' ||
    !departures(s, line.id).some((d) => d.consistId === id)
  )
    return null;
  const name = neighbourOf(s.network, line.id).name;
  if (!line.accepted.includes(id))
    return line.requests.includes(id)
      ? (neighbourRefusal(s, line, id) ?? `Wartet auf Zusage aus ${name}.`)
      : `Im Stellwerk bei ${name} anfragen.`;
  const conflict = blockConflict(line, 'outbound', id);
  if (conflict) return conflict;
  if (!line.block) return `Ausfahrterlaubnis nach ${name} anfragen.`;
  return virtualConflict(s, line, 'outbound', id);
}

export function processRequests(s: GameState, line: LineBlockState) {
  if (!line.requests.length) return;
  const active = departures(s, line.id);
  line.requests = line.requests.filter((id) => {
    if (
      s.interlockingMode !== 'manual' ||
      !active.some((d) => d.consistId === id)
    )
      return false;
    if (neighbourRefusal(s, line, id)) return true;
    const message = acceptTrain(s, line, id);
    if (message) emit(s, message, 'success');
    return false;
  });
}

export function offerService(
  s: GameState,
  lineId: string,
  id: string,
  visit: number,
) {
  const line = s.lineBlocks.find((l) => l.id === lineId);
  if (
    s.interlockingMode !== 'manual' ||
    !line ||
    !departures(s, lineId).some((d) => d.consistId === id && d.visit === visit)
  )
    throw Error('Diese Ausfahrt steht nicht an.');
  if (line.requests.includes(id) || line.accepted.includes(id))
    throw Error('Dieser Zug wurde bereits angeboten.');
  line.requests.push(id);
  processRequests(s, line);
}
