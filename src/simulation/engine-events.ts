import type { GameState } from '../shared/types';

export function emit(
  s: GameState,
  message: string,
  kind: 'info' | 'success' | 'warning' = 'info',
) {
  s.events.push({ id: s.nextId++, time: s.time, message, kind });
  s.events = s.events.slice(-40);
}
