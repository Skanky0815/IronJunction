import { shuntingTrack } from '../shared/level-interlocking';
import type { Arrival, Consist, GameState } from '../shared/types';
import type { Goal } from './engine-guards';
import { needsReversal, reachable, reversedCopy } from './journey-reach';
import { arrivalFacing } from './locomotive-condition';
import { clearance } from './signalling';
import { directDirection, legRoute, planTurns } from './journey-turns';

export type JourneyTarget = Goal & { arrival?: Arrival };

function arrivalAccept(s: GameState, c: Consist, arrival?: Arrival) {
  const facing = arrivalFacing(s, c);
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

function standing(c: Consist) {
  return c.speed === 0 && c.target === null && !c.journey;
}

function turnBlocked(s: GameState, c: Consist, turn: Goal) {
  const route = legRoute(s, c, turn);
  if (!route) return false;
  const consists = s.consists.filter((x) => x.id === c.id || standing(x));
  const free = clearance({ ...s, consists }, { ...c, path: route.legs });
  return free < route.end - c.head;
}

function turnPlan(s: GameState, c: Consist, goal: JourneyTarget) {
  const accept = arrivalAccept(s, c, goal.arrival);
  const turns = planTurns(s, c, goal, accept(0));
  const ahead = turns && { reverse: false, turns };
  if (ahead && !turnBlocked(s, c, ahead.turns[0])) return ahead;
  const back = reversedCopy(s, c);
  const behind = planTurns(s, back, goal, accept(1));
  if (!behind || (ahead && turnBlocked(s, back, behind[0]))) return ahead;
  return { reverse: true, turns: behind };
}

export function journeyPlan(s: GameState, c: Consist, goal: JourneyTarget) {
  if (c.movementMode === 'train' && shuntingTrack(s.network, goal.edgeId))
    return null;
  const back = reversedCopy(s, c);
  if (needsReversal(s, c, goal) && fits(s, back, goal, 1))
    return { reverse: true, turns: [] };
  if (reachable(s, c, goal) && fits(s, c, goal, 0))
    return { reverse: false, turns: [] };
  return turnPlan(s, c, goal);
}
