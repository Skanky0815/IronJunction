import type { Consist, GameState } from '../shared/types';
import { serviceExit } from './service-portals';
import { travelOf, portalById } from './portals';
import { transferPortal } from './freight-phases';
import { THROUGH_SERVICES } from './train-services';
import { neighbourOf, trainName } from './neighbours';
import { waitingTrains } from './dispatching';

function regularExit(s: GameState, c: Consist) {
  for (const key of ['passenger', 'counterPassenger'] as const)
    if (s[key]?.consistId === c.id)
      return serviceExit(s.network, 'passenger', travelOf(s[key].direction));
  for (const id of THROUGH_SERVICES)
    if (s[id]?.consistId === c.id)
      return serviceExit(s.network, id, travelOf(s[id].direction));
  return null;
}

export function exitLineOf(s: GameState, c: Consist) {
  const run = s.westhafenRuns?.find((r) => r.consistId === c.id);
  if (run && ['boarding', 'departing'].includes(run.phase)) return run.exit;
  if (s.freight?.consistId === c.id) return transferPortal(s).lineId;
  return regularExit(s, c)?.lineId ?? null;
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
