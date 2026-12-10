import type { Consist, GameState, LineBlockState } from '../shared/types';
import { dispatcherCall, radio, voiced } from './radio';
import { neighbourOf, trainName } from './neighbours';
import { portalOfLine } from './portals';
import { portalNeighbour } from './line-run';
import { clock } from './special-trains';
import { exitLineOf } from './line-commitment';
import { lineTrainEta } from './virtual-line';

function destination(s: GameState, line: LineBlockState, c: Consist) {
  const exit = exitLineOf(s, c);
  return exit && exit !== line.id
    ? ` nach ${neighbourOf(s.network, exit).name}`
    : '';
}

export function announceDeparture(
  s: GameState,
  line: LineBlockState,
  c: Consist,
) {
  const t = line.trains.find((x) => x.consistId === c.id);
  if (!t) return;
  const neighbourId = portalNeighbour(portalOfLine(s.network, line.id)) ?? '';
  const train = trainName(s, c.id);
  const via = destination(s, line, c);
  const eta = `, Ankunft gegen ${clock(lineTrainEta(s, line.id, t))}`;
  radio(
    s,
    voiced(dispatcherCall(s, neighbourId, c), 'train-announce', {
      train,
      via,
      eta,
    }),
    `Ich schicke ${train}${via} in deine Richtung${eta}.`,
  );
}
