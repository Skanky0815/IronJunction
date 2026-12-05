import type { Consist, GameState } from '../shared/types';
import { startService } from './engine-consist-commands';
import { emit } from './engine-events';
export function finishCraneJourney(s: GameState, c: Consist) {
  const journey = c.journey,
    kind = journey?.service;
  delete c.journey;
  if (c.stopReason !== 'destination') return;
  if (journey?.final) {
    c.reverseGoal = {
      ...journey.final,
      ...(kind ? { service: kind } : {}),
      ...(journey.arrival ? { arrival: journey.arrival } : {}),
    };
    return;
  }
  if (!kind) return;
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
