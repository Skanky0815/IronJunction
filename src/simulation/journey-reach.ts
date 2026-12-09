import type { Consist, GameState } from '../shared/types';
import { consistLength, locate, pathLength, routeTo } from './track';
import type { Goal } from './engine-guards';

export function reversedCopy(s: GameState, c: Consist): Consist {
  return {
    ...c,
    head: pathLength(s.network, c.path) - c.head + consistLength(s, c),
    path: c.path
      .toReversed()
      .map((l) => ({ ...l, direction: l.direction === 1 ? -1 : 1 })),
    vehicleIds: c.vehicleIds.toReversed(),
  };
}

export function reachable(s: GameState, c: Consist, goal: Goal) {
  const front = locate(s.network, c.path, c.head);
  return !!routeTo(s.network, front, goal.edgeId, goal.distance, true);
}

export function needsReversal(s: GameState, c: Consist, goal: Goal) {
  return !reachable(s, c, goal) && reachable(s, reversedCopy(s, c), goal);
}
