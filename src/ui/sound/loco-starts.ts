import type { Consist, GameState } from '../../shared/types';
import { working } from '../../simulation/locomotive-condition';
import type { Whistle } from './sound-engine';

export type Motion = { time: number; standing: ReadonlySet<string> };
export type Start = { id: string; whistle: Whistle };

const MAX_STEP_SECONDS = 5;

function locomotives(state: GameState, consist: Consist) {
  return consist.vehicleIds.filter((id) => working(state.vehicles[id]));
}

export function motionOf(state: GameState): Motion {
  const standing = state.consists
    .filter((c) => c.speed === 0 && !c.offstage)
    .flatMap((c) => locomotives(state, c));
  return { time: state.time, standing: new Set(standing) };
}

export function locoStarts(prev: Motion, state: GameState): Start[] {
  const step = state.time - prev.time;
  if (step <= 0 || step > MAX_STEP_SECONDS) return [];
  return state.consists.flatMap((c) => {
    const [id] = c.offstage || !c.speed ? [] : locomotives(state, c);
    if (!id || c.cab || !prev.standing.has(id)) return [];
    const train = c.movementMode === 'train';
    return { id, whistle: train ? 'trainWhistle' : 'shuntingWhistle' };
  });
}
