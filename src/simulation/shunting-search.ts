import type { Consist, GameState, ShuntStep } from '../shared/types';
import type { Goal } from './engine-guards';
import { reachable, reversedCopy } from './journey-reach';
import { legRoute, planTurns } from './journey-turns';
import { clearance } from './signalling';
import { consistLength, locate } from './track';

export type Candidate = { train: Consist; steps: ShuntStep[] };
type Reach = (
  s: GameState,
  c: Consist,
  goal: Goal,
  group?: Consist,
) => Consist | null;

export function course(s: GameState, c: Consist, goal: Goal) {
  const starts = [c, reversedCopy(s, c)];
  for (const start of starts)
    if (reachable(s, start, goal)) return { start, turns: [] };
  for (const start of starts) {
    const turns = planTurns(s, start, goal);
    if (turns) return { start, turns };
  }
  return null;
}

export function advance(s: GameState, c: Consist, goal: Goal, group?: Consist) {
  const route = legRoute(s, c, goal);
  if (!route) return null;
  const path = route.legs;
  const free = clearance(s, { ...c, path });
  if (!group)
    return free < route.end - c.head - 1e-6
      ? null
      : { ...c, path, head: route.end };
  const end = path.at(-1)!;
  const front = locate(s.network, group.path, group.head);
  const added =
    front.direction === end.direction ? group : reversedCopy(s, group);
  const tip = locate(s.network, added.path, added.head);
  const head = route.end + (tip.distance - goal.distance) * end.direction;
  if (Math.abs(head - consistLength(s, added) - c.head - free) > 0.001)
    return null;
  return {
    ...c,
    head,
    path,
    vehicleIds: [...added.vehicleIds, ...c.vehicleIds],
  };
}

export function project(s: GameState, c: Consist, goal: Goal, group?: Consist) {
  const plan = course(s, c, goal);
  if (!plan) return null;
  let train = plan.start;
  for (const turn of plan.turns) {
    const arrived = advance(s, train, turn);
    if (!arrived) return null;
    train = reversedCopy(s, arrived);
  }
  return advance(s, train, goal, group);
}

export function collect(
  s: GameState,
  node: Candidate,
  group: Consist,
  reach: Reach = project,
): Candidate | null {
  const wagonIds = group.vehicleIds;
  const goal = locate(
    s.network,
    group.path,
    group.head - s.vehicles[wagonIds[0]].length / 2,
  );
  const tail = locate(
    s.network,
    group.path,
    group.head - consistLength(s, group),
  );
  if (
    tail.edgeId !== goal.edgeId ||
    locate(s.network, group.path, group.head).edgeId !== goal.edgeId
  )
    return null;
  const train = reach(s, node.train, goal, group);
  if (!train) return null;
  const track = s.network.edges[goal.edgeId].name.split(' · ')[0];
  const label = `${wagonIds.length} Wagen · ${s.vehicles[wagonIds[0]].number} · ${track}`;
  return { train, steps: [...node.steps, { kind: 'couple', wagonIds, label }] };
}
