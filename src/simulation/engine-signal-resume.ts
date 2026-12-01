import type { Consist, GameState } from '../shared/types';
import { applyCommand } from './engine';
import { cancelReservation } from './signalling';
import { emit } from './engine-events';
import { captureRollback, restoreEvents } from './engine-rollback';

function reportResumeFailure(
  s: GameState,
  c: Consist,
  rollback: ReturnType<typeof captureRollback>,
) {
  const reason = s.events.at(-1)?.message ?? 'Fahrweg prüfen.';
  restoreEvents(s, rollback);
  const status = `Wartet: ${reason}`;
  if (c.status !== status) {
    c.status = status;
    emit(s, status);
  }
}
export function resumeAfterSignal(s: GameState, c: Consist) {
  const goal = {
    edgeId: c.signalWait!.edgeId,
    distance: c.signalWait!.distance,
  };
  cancelReservation(s, c);
  c.plan = goal;
  const rollback = captureRollback(s);
  applyCommand(s, { type: 'setRoute', consistId: c.id });
  const r = s.reservations.find((r) => r.consistId === c.id);
  if (r?.phase === 'set')
    applyCommand(s, { type: 'startRoute', routeId: r.id });
  else reportResumeFailure(s, c, rollback);
}
