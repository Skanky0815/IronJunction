import type { GameState } from '../shared/types';

export type Rollback = {
  points: string[];
  events: GameState['events'];
  nextId: number;
};
export function captureRollback(s: GameState): Rollback {
  return {
    points: s.network.switches.map((sw) => sw.active),
    events: [...s.events],
    nextId: s.nextId,
  };
}
export function restoreEvents(s: GameState, rollback: Rollback) {
  s.events = rollback.events;
  s.nextId = rollback.nextId;
}
export function restorePoints(s: GameState, points: string[]) {
  s.network.switches.forEach((sw, i) => (sw.active = points[i]));
}
export function restoreRollback(s: GameState, rollback: Rollback) {
  restorePoints(s, rollback.points);
  restoreEvents(s, rollback);
}
