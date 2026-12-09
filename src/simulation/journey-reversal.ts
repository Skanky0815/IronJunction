import type { GameState } from '../shared/types';
import { applyCommand } from './engine';

export { needsReversal, reachable, reversedCopy } from './journey-reach';

export function tickReversals(s: GameState) {
  for (const c of s.consists) {
    if (!c.reverseGoal || c.speed !== 0 || c.target !== null) continue;
    const { service, ...goal } = c.reverseGoal;
    delete c.reverseGoal;
    applyCommand(s, { type: 'driveTo', consistId: c.id, ...goal });
    if (service && c.journey) c.journey.service = service;
  }
}
