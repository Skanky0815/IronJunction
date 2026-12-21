import { shuntingTrack } from '../shared/level-interlocking';
import type { Arrival, Consist, GameState } from '../shared/types';
import type { Goal } from './engine-guards';
import { needsReversal, reachable, reversedCopy } from './journey-reach';
import { directDirection, planTurns } from './journey-turns';

export type JourneyTarget = Goal & { arrival?: Arrival };

function arrivalAccept(s: GameState, c: Consist, arrival?: Arrival) {
  const facing = s.vehicles[c.vehicleIds[0]].facing;
  return (offset: number) => (direction: 1 | -1, turns: number) =>
    !arrival ||
    (direction === arrival.direction &&
      (turns + offset) % 2 === (facing === arrival.facing ? 0 : 1));
}

function fits(s: GameState, c: Consist, goal: JourneyTarget, flipped: number) {
  if (!goal.arrival) return true;
  const direction = directDirection(s, c, goal);
  return (
    !!direction && arrivalAccept(s, c, goal.arrival)(flipped)(direction, 0)
  );
}

export function journeyPlan(s: GameState, c: Consist, goal: JourneyTarget) {
  if (c.movementMode === 'train' && shuntingTrack(s.network, goal.edgeId))
    return null;
  const back = reversedCopy(s, c);
  if (needsReversal(s, c, goal) && fits(s, back, goal, 1))
    return { reverse: true, turns: [] };
  if (reachable(s, c, goal) && fits(s, c, goal, 0))
    return { reverse: false, turns: [] };
  const accept = arrivalAccept(s, c, goal.arrival);
  const ahead = planTurns(s, c, goal, accept(0));
  if (ahead) return { reverse: false, turns: ahead };
  const behind = planTurns(s, back, goal, accept(1));
  return behind ? { reverse: true, turns: behind } : null;
}
