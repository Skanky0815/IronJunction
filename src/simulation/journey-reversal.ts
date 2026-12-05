import type { Consist, GameState } from '../shared/types';
import { applyCommand } from './engine';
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

export function tickReversals(s: GameState) {
  for (const c of s.consists) {
    if (!c.reverseGoal || c.speed !== 0 || c.target !== null) continue;
    const { service, ...goal } = c.reverseGoal;
    delete c.reverseGoal;
    applyCommand(s, { type: 'driveTo', consistId: c.id, ...goal });
    if (service && c.journey) c.journey.service = service;
  }
}
