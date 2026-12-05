import type { GameState, RadioCall } from '../shared/types';

export const EVENT_LIMIT = 80;

export function emit(
  s: GameState,
  message: string,
  kind: 'info' | 'success' | 'warning' = 'info',
  radio?: RadioCall,
) {
  s.events.push({
    id: s.nextId++,
    time: s.time,
    message,
    kind,
    ...(radio && { radio }),
  });
  s.events = s.events.slice(-EVENT_LIMIT);
}
