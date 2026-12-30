import { coupledPosition } from '../shared/coupled-switches';
import { flankNeeds } from './flank-protection';
import type { Consist, GameState, Leg } from '../shared/types';
import { locate, occupancy } from './track';
import { routeOptions, type RouteOption } from './route-options';
import { makeReservation } from './signalling-reservation';
import { reservationConflict } from './signalling-conflicts';

export type PointAt = (
  s: GameState,
  a: Leg,
  b: Leg,
) => { id: string; branch: string } | null;

export function pointsOf(s: GameState, legs: Leg[], pointAt: PointAt) {
  const points = new Map<string, string>();
  for (let i = 1; i < legs.length; i++) {
    const point = pointAt(s, legs[i - 1], legs[i]);
    if (!point) continue;
    if (points.has(point.id) && points.get(point.id) !== point.branch)
      return null;
    points.set(point.id, point.branch);
  }
  for (const need of flankNeeds(s.network, legs))
    for (const { switchId, branch } of need.switches)
      if (!points.has(switchId)) points.set(switchId, branch);
  return withCoupled(s, points);
}

function withCoupled(s: GameState, points: Map<string, string>) {
  for (const [id, branch] of [...points]) {
    const partner = coupledPosition(s.network, id, branch);
    if (!partner) continue;
    if ((points.get(partner.id) ?? partner.branch) !== partner.branch)
      return null;
    points.set(partner.id, partner.branch);
  }
  return points;
}

function occupiedOnWay(s: GameState, c: Consist, route: RouteOption) {
  const end = c.movementMode === 'shunt' ? -1 : undefined;
  const way = route.legs.slice(1, end).map((l) => l.edgeId);
  return occupancy(s).some(
    (o) => o.consistId !== c.id && way.includes(o.edgeId),
  );
}

function withPoints<T>(
  s: GameState,
  points: Map<string, string>,
  check: () => T,
) {
  const before = s.network.switches.map((sw) => sw.active);
  for (const [id, branch] of points)
    s.network.switches.find((sw) => sw.id === id)!.active = branch;
  try {
    return check();
  } finally {
    s.network.switches.forEach((sw, i) => (sw.active = before[i]));
  }
}

function admissible(
  s: GameState,
  c: Consist,
  route: RouteOption,
  lockReason: (id: string) => string | null,
  pointAt: PointAt,
) {
  const points = pointsOf(s, route.legs, pointAt);
  if (!points) return false;
  for (const [id, branch] of points) {
    const sw = s.network.switches.find((x) => x.id === id)!;
    if (sw.active !== branch && (sw.hand || lockReason(id))) return false;
  }
  if (occupiedOnWay(s, c, route)) return false;
  const front = locate(s.network, c.path, c.head);
  const proposed = {
    ...c,
    path: [...c.path.slice(0, front.index), ...route.legs],
    target: c.head + route.distance,
  };
  return withPoints(
    s,
    points,
    () => !reservationConflict(s, makeReservation(s, proposed), true),
  );
}

type Goal = { edgeId: string; distance: number };

function optionsFor(s: GameState, c: Consist, goal: Goal) {
  const front = locate(s.network, c.path, c.head);
  return routeOptions(s.network, front, goal.edgeId, goal.distance);
}

export function admissibleRoute(
  s: GameState,
  c: Consist,
  goal: Goal,
  lockReason: (id: string) => string | null,
  pointAt: PointAt,
) {
  return (
    optionsFor(s, c, goal).find((r) =>
      admissible(s, c, r, lockReason, pointAt),
    ) ?? null
  );
}

export function chooseRoute(
  s: GameState,
  c: Consist,
  goal: Goal,
  lockReason: (id: string) => string | null,
  pointAt: PointAt,
) {
  const options = optionsFor(s, c, goal);
  if (c.movementMode === 'train') return options[0] ?? null;
  return (
    options.find((r) => admissible(s, c, r, lockReason, pointAt)) ??
    options[0] ??
    null
  );
}
