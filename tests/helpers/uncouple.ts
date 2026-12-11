import type { GameState } from '../../src/shared/types';
import { applyCommand, tick } from '../../src/simulation/engine';

export function splitAndWait(s: GameState, consistId: string, after: number) {
  applyCommand(s, { type: 'split', consistId, after });
  settleShunter(s);
}

export function settleShunter(s: GameState) {
  const paused = s.paused;
  s.paused = false;
  for (let i = 0; i < 20 * 120 && s.consists.some((c) => c.uncoupling); i++)
    tick(s);
  s.paused = paused;
}
