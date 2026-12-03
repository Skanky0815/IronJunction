import type { Consist, GameState } from '../shared/types';
import { startService } from './engine-consist-commands';
import { emit } from './engine-events';
export function finishCraneJourney(s: GameState, c: Consist) {
  const kind = c.journey?.service;
  delete c.journey;
  if (!kind || c.stopReason !== 'destination') return;
  try {
    startService(s, c, { type: 'service', consistId: c.id, kind });
  } catch (error) {
    emit(
      s,
      error instanceof Error ? error.message : 'Versorgung nicht möglich.',
      'warning',
    );
  }
}
