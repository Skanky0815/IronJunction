import { memoByNetwork } from '../tracks/track3d/track3d-network-memo';
import type { Network, Point } from '../../shared/types';
import { roadPlan } from '../road-plan';
import { interlockingBuildingPlacement } from '../interlocking-building-placement';

import { rearPoint, wardenWalk } from './warden-paths';
import { trackHits } from './track-index';
import { plateauHeight, YARD_TOP } from './yard-plateaus';

export type AccessPath = { points: Point[]; width: number };

const DRIVE_WIDTH = 6;
const FOOTPATH_WIDTH = 2;
const MAX_FOOTPATH = 200;
const ROAD_REACH = 250;
const MAX_SAME_SIDE = 400;
const YARD_ENTRY = 3;

function nearestOnSegment(p: Point, a: Point, b: Point) {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    t = Math.max(
      0,
      Math.min(
        1,
        ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1),
      ),
    );
  return { x: a.x + dx * t, y: a.y + dy * t };
}

function nearestRoadPoint(n: Network, p: Point) {
  const distance = (q: Point) => Math.hypot(q.x - p.x, q.y - p.y);
  return roadCandidates(n, p).reduce((a, b) =>
    distance(a) <= distance(b) ? a : b,
  );
}

function intoYard(n: Network, from: Point, to: Point) {
  const length = Math.hypot(to.x - from.x, to.y - from.y),
    at = (d: number) => ({
      x: from.x + ((to.x - from.x) * d) / length,
      y: from.y + ((to.y - from.y) * d) / length,
    });
  for (let d = 0; d < length; d += 1)
    if (plateauHeight(n, at(d)) >= YARD_TOP)
      return at(Math.min(length, d + YARD_ENTRY));
  return to;
}

function interlockingTargets(n: Network): Point[] {
  return n.interlockings.map((box) => interlockingBuildingPlacement(n, box));
}

const pathLength = (points: Point[]) =>
  points
    .slice(1)
    .reduce(
      (t, b, i) => t + Math.hypot(b.x - points[i].x, b.y - points[i].y),
      0,
    );

const nearRoad = (n: Network, p: Point) => {
  const q = nearestRoadPoint(n, p);
  return Math.hypot(q.x - p.x, q.y - p.y) <= ROAD_REACH;
};

function wardenPath(n: Network, target: Point, rear: Point): Point[] {
  const options = [true, false]
    .map((forward) => wardenWalk(n, target, forward, (p) => nearRoad(n, p)))
    .filter((lane) => lane.length)
    .map((lane) => [rear, ...lane, nearestRoadPoint(n, lane[lane.length - 1])]);
  const rank = (p: Point[]) =>
    pathLength(p) + (nearRoad(n, p[p.length - 2]) ? 0 : 1e6);
  options.sort((a, b) => rank(a) - rank(b));
  return options[0] ?? [];
}

function roadCandidates(n: Network, p: Point) {
  return roadPlan(n).routes.flatMap(({ points }) =>
    points.slice(1).map((b, i) => nearestOnSegment(p, points[i], b)),
  );
}
function apronCandidates(n: Network, p: Point) {
  const apron = roadPlan(n).apron ?? [];
  return apron.map((a, i) =>
    nearestOnSegment(p, a, apron[(i + 1) % apron.length]),
  );
}
function sameSide(n: Network, rear: Point) {
  return [...roadCandidates(n, rear), ...apronCandidates(n, rear)]
    .map((c) => ({ c, d: Math.hypot(c.x - rear.x, c.y - rear.y) }))
    .filter(({ d }) => d <= MAX_SAME_SIDE)
    .sort((a, b) => a.d - b.d)
    .find(({ c }) => !trackHits(n, rear, c).length)?.c;
}

function footpath(n: Network, target: Point): AccessPath {
  const rear = rearPoint(n, target),
    near = sameSide(n, rear);
  if (near) return { points: [near, rear], width: FOOTPATH_WIDTH };
  const road = nearestRoadPoint(n, rear);
  if (Math.hypot(road.x - rear.x, road.y - rear.y) <= MAX_FOOTPATH)
    return { points: [road, rear], width: FOOTPATH_WIDTH };
  return { points: wardenPath(n, target, rear), width: FOOTPATH_WIDTH };
}

export const accessPaths = memoByNetwork((n: Network): AccessPath[] => {
  const plan = roadPlan(n);
  if (!plan.routes.some((r) => r.points.length > 1)) return [];
  return [
    ...(plan.drives ?? []).map((t) => {
      const road = nearestRoadPoint(n, t);
      return { points: [road, intoYard(n, road, t)], width: DRIVE_WIDTH };
    }),
    ...(plan.footpaths ? interlockingTargets(n) : [])
      .map((t) => footpath(n, t))
      .filter((p) => p.points.length > 1),
  ];
});
