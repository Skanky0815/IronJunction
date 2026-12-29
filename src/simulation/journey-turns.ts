import type { Consist, GameState, Leg, Network } from '../shared/types';
import { consistLength, locate, routeTo, transitions } from './track';
import { limitAhead } from './stop-markers';
import { usesShuntingOnlyTrack, type Goal } from './engine-guards';
import { arrivalFacing } from './locomotive-condition';
import { reversedCopy } from './journey-reach';

const TURN_COST = 250;
const MAX_TURNS = 3;
const MARGIN = 6;

type State = { leg: Leg; turns: number; cost: number; prev: State | null };
const key = (l: Leg, turns: number) => `${l.edgeId}/${l.direction}/${turns}`;

function entryClearance(n: Network, leg: Leg) {
  const edge = n.edges[leg.edgeId],
    node = leg.direction === 1 ? edge.from : edge.to,
    sw = n.switches.find((s) => s.nodeId === node);
  if (!sw) return 0;
  const layout = n.turnouts.find((t) => t.switchId === sw.id);
  return layout?.clearance[leg.edgeId] ?? 0;
}

export function turnPoint(n: Network, leg: Leg, length: number): Goal | null {
  const edge = n.edges[leg.edgeId],
    along = entryClearance(n, leg) + length + MARGIN,
    exit = entryClearance(n, {
      edgeId: leg.edgeId,
      direction: leg.direction === 1 ? -1 : 1,
    });
  if (along > edge.geometry.length - exit - 2) return null;
  return {
    edgeId: leg.edgeId,
    distance: leg.direction === 1 ? along : edge.geometry.length - along,
  };
}

function expand(n: Network, state: State, length: number): State[] {
  const next = transitions(n, state.leg, true).map((leg) => ({
    leg,
    turns: state.turns,
    cost: state.cost + n.edges[leg.edgeId].geometry.length,
    prev: state,
  }));
  if (state.prev && state.turns < MAX_TURNS && turnPoint(n, state.leg, length))
    next.push({
      leg: {
        edgeId: state.leg.edgeId,
        direction: state.leg.direction === 1 ? -1 : 1,
      },
      turns: state.turns + 1,
      cost: state.cost + TURN_COST,
      prev: state,
    });
  return next;
}

export type TurnAccept = (direction: 1 | -1, turns: number) => boolean;

function search(
  n: Network,
  start: Leg,
  goal: Goal,
  length: number,
  accept: TurnAccept,
) {
  const open: State[] = [{ leg: start, turns: 0, cost: 0, prev: null }];
  const seen = new Set<string>();
  while (open.length) {
    open.sort((a, b) => a.cost - b.cost);
    const state = open.shift()!;
    const id = key(state.leg, state.turns);
    if (seen.has(id)) continue;
    seen.add(id);
    if (
      state.leg.edgeId === goal.edgeId &&
      state.turns > 0 &&
      accept(state.leg.direction, state.turns)
    )
      return state;
    open.push(...expand(n, state, length));
  }
  return null;
}

function turnLegs(state: State) {
  const legs: Leg[] = [];
  for (let s: State | null = state; s?.prev; s = s.prev)
    if (s.turns > s.prev.turns) legs.unshift(s.prev.leg);
  return legs;
}

export function legRoute(s: GameState, c: Consist, goal: Goal, strict = true) {
  const front = locate(s.network, c.path, c.head);
  const route = routeTo(s.network, front, goal.edgeId, goal.distance, true);
  if (!route) return null;
  if (
    c.movementMode === 'train' &&
    usesShuntingOnlyTrack(s.network, route.legs)
  )
    return null;
  const legs = [...c.path.slice(0, front.index), ...route.legs];
  const end = c.head + route.distance;
  return strict && limitAhead(s, legs, c.head, end, c.movementMode, c.id)
    ? null
    : { legs, end };
}

function arriveAt(s: GameState, c: Consist, goal: Goal): Consist | null {
  const route = legRoute(s, c, goal);
  return route
    ? reversedCopy(s, { ...c, path: route.legs, head: route.end })
    : null;
}

function finalDirection(s: GameState, c: Consist, points: Goal[], goal: Goal) {
  let current: Consist | null = c;
  for (const point of points) {
    current = current && arriveAt(s, current, point);
    if (!current) return null;
  }
  return legRoute(s, current!, goal, false)?.legs.at(-1)?.direction ?? null;
}

export function directDirection(s: GameState, c: Consist, goal: Goal) {
  return finalDirection(s, c, [], goal);
}

export function planTurn(
  s: GameState,
  c: Consist,
  goal: Goal,
  accept: TurnAccept = () => true,
): Goal | null {
  return planTurns(s, c, goal, accept)?.[0] ?? null;
}

export function planTurns(
  s: GameState,
  c: Consist,
  goal: Goal,
  accept: TurnAccept = () => true,
): Goal[] | null {
  const front = locate(s.network, c.path, c.head),
    length = consistLength(s, c);
  const found = search(s.network, front, goal, length, accept);
  if (!found) return null;
  const points = turnLegs(found).map((leg) =>
    turnPoint(s.network, leg, length),
  );
  if (points.some((p) => !p)) return null;
  const goals = points as Goal[];
  const direction = finalDirection(s, c, goals, goal);
  return direction && accept(direction, goals.length) ? goals : null;
}

export type TurnOption = { goal: Goal; direction: 1 | -1; facing: 1 | -1 };

function turnAccepts(option: TurnOption, facing: number, offset: number) {
  return (direction: 1 | -1, turns: number) =>
    direction === option.direction &&
    (turns + offset) % 2 === (facing === option.facing ? 0 : 1);
}

export function turnArrival(s: GameState, c: Consist, options: TurnOption[]) {
  const facing = arrivalFacing(s, c),
    back = reversedCopy(s, c);
  const option = options.find(
    (o) =>
      planTurn(s, c, o.goal, turnAccepts(o, facing, 0)) ??
      planTurn(s, back, o.goal, turnAccepts(o, facing, 1)),
  );
  return option
    ? {
        ...option.goal,
        arrival: { direction: option.direction, facing: option.facing },
      }
    : null;
}
