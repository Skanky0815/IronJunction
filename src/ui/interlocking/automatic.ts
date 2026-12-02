import type { GameState, Interlocking } from '../../shared/types';
import { blockPostState } from '../../simulation/block-signals';

export function automaticBox(state: GameState, box: Pick<Interlocking, 'id'>) {
  return (
    state.interlockingMode === 'automatic' ||
    !!blockPostState(state, box.id)?.automatic
  );
}

export function automaticTitle(state: GameState, box: Interlocking) {
  return automaticBox(state, box)
    ? `${box.name} · automatisch gesteuert`
    : box.name;
}
