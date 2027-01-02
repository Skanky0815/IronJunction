import type { Consist, GameState, Leg, ShuntStep } from '../shared/types';
import type { Goal } from './engine-guards';
import { reversedCopy } from './journey-reach';
import { turnPoint } from './journey-turns';
import { advance, collect, type Candidate } from './shunting-search';
import {
  consistLength,
  locate,
  occupancy,
  pathLength,
  transitions,
} from './track';

const MAX_DRIVES = 3;
const MAX_STANDS = 80;

function standing(s: GameState, c: Consist): Consist {
  const front = locate(s.network, c.path, c.head);
  const tail = locate(s.network, c.path, c.head - consistLength(s, c));
  const behind = pathLength(s.network, c.path.slice(0, tail.index));
  const path = c.path.slice(tail.index, front.index + 1);
  return { ...c, path, head: c.head - behind };
}

function clearedState(
  s: GameState,
  train: Consist,
  group?: Consist,
): GameState {
  const others = s.consists.filter((c) => c.id !== train.id && !c.offstage);
  const parts = occupancy({ ...s, consists: [train, ...others] });
  const edgesOf = (id: string) =>
    parts.filter((p) => p.consistId === id).map((p) => p.edgeId);
  const own = new Set([
    ...edgesOf(train.id),
    ...(group ? edgesOf(group.id) : []),
  ]);
  const near = others.filter((c) => edgesOf(c.id).some((id) => own.has(id)));
  const kept = new Set([...own, ...near.flatMap((c) => edgesOf(c.id))]);
  const taken = new Set(parts.map((p) => p.edgeId).filter((x) => !kept.has(x)));
  const edges = Object.fromEntries(
    Object.entries(s.network.edges).filter(([id]) => !taken.has(id)),
  );
  const consists = [train, ...near].map((c) => standing(s, c));
  return { ...s, consists, network: { ...s.network, edges } };
}

function legsAhead(s: GameState, free: GameState, from: Leg) {
  const edges = free.network.edges;
  const queue = [{ leg: from, cost: 0 }];
  const seen = new Set<string>();
  const found: Leg[] = [];
  while (queue.length) {
    queue.sort((a, b) => a.cost - b.cost);
    const { leg, cost } = queue.shift()!;
    if (seen.has(legKey(leg))) continue;
    seen.add(legKey(leg));
    if (leg !== from) found.push(leg);
    for (const next of transitions(s.network, leg, true)) {
      const edge = edges[next.edgeId];
      if (edge) queue.push({ leg: next, cost: cost + edge.geometry.length });
    }
  }
  return found;
}

const legKey = (leg: Leg) => `${leg.edgeId}/${leg.direction}`;

function driveStep(s: GameState, goal: Goal): ShuntStep {
  const { edgeId, distance } = goal;
  const label = s.network.edges[edgeId].name;
  return { kind: 'drive', edgeId, distance, label };
}

export function driveDirect(
  s: GameState,
  c: Consist,
  goal: Goal,
  group?: Consist,
) {
  const free = clearedState(s, c, group);
  if (!free.network.edges[goal.edgeId]) return null;
  const start = free.consists[0];
  const target = group && standing(s, group);
  return (
    advance(free, start, goal, target) ??
    advance(free, reversedCopy(free, start), goal, target)
  );
}

function nextStands(s: GameState, node: Candidate, seen: Set<string>) {
  const free = clearedState(s, node.train);
  const start = free.consists[0];
  const length = consistLength(s, start);
  return [start, reversedCopy(free, start)].flatMap((train) => {
    const { edgeId, direction } = locate(s.network, train.path, train.head);
    return legsAhead(s, free, { edgeId, direction }).flatMap((leg) => {
      const point = !seen.has(legKey(leg)) && turnPoint(s.network, leg, length);
      const arrived = point && advance(free, train, point);
      if (!arrived) return [];
      seen.add(legKey(leg));
      return [{ train: arrived, steps: [...node.steps, driveStep(s, point)] }];
    });
  });
}

export function stands(s: GameState, node: Candidate): Candidate[] {
  const seen = new Set<string>();
  const found: Candidate[] = [];
  let depth = [node];
  for (let n = 0; n < MAX_DRIVES && depth.length; n++) {
    depth = depth.flatMap((from) =>
      found.length < MAX_STANDS ? nextStands(s, from, seen) : [],
    );
    found.push(...depth);
  }
  return found;
}

export function collectBehind(s: GameState, node: Candidate) {
  const from = stands(s, node);
  return (group: Consist) => {
    const leading = new Set([collect(s, node, group)?.train.vehicleIds[0]]);
    const found: Candidate[] = [];
    for (const stand of from) {
      const next = collect(s, stand, group, driveDirect);
      if (!next || leading.has(next.train.vehicleIds[0])) continue;
      leading.add(next.train.vehicleIds[0]);
      found.push(next);
    }
    return found;
  };
}
