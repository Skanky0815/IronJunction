import type { Command, GameState } from '../shared/types';
import { emit } from './engine-events';
import { dispatchCommand } from './engine-commands';

export { emit } from './engine-events';
export { FIXED_DT, tick } from './engine-tick';
export function applyCommand(
  s: GameState,
  command: Command,
  automatic = false,
  prepared = false,
): void {
  try {
    dispatchCommand(s, command, { automatic, prepared });
  } catch (error) {
    emit(
      s,
      error instanceof Error ? error.message : 'Befehl fehlgeschlagen.',
      'warning',
    );
  }
}
