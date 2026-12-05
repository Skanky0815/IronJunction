import type { Network, Point } from '../../shared/types';
import { quarrySite } from '../../simulation/quarry-site';
import { DEPOT_APRON } from '../depot-sites';
import { INDUSTRY_AREAS } from '../industry-areas';
import { LANDSCAPE_ROADS } from '../landscape-layout';
import { signalBoxPlacement } from '../signal-box-placement';
import { blockPostPlacement } from '../block-post-placement';
import { networkMemo } from '../tracks/track3d/track3d-network-memo';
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

export function nearestRoadPoint(p: Point) {
  let best = { x: 0, y: 0 },
    distance = Infinity;
  for (const road of LANDSCAPE_ROADS)
    for (let i = 0; i < road.length - 2; i += 2) {
      const q = nearestOnSegment(
        p,
        { x: road[i], y: road[i + 1] },
        { x: road[i + 2], y: road[i + 3] },
      );
      const d = Math.hypot(q.x - p.x, q.y - p.y);
      if (d < distance) [best, distance] = [q, d];
    }
  return best;
}

const centroid = (points: Point[]) => ({
  x: points.reduce((t, p) => t + p.x, 0) / points.length,
  y: points.reduce((t, p) => t + p.y, 0) / points.length,
});

function driveTargets(n: Network): Point[] {
  const saw = INDUSTRY_AREAS.find((a) => a.id === 'saw')!,
    quarry = quarrySite(n);
  return [
    centroid(DEPOT_APRON),
    { x: saw.x + saw.w / 2, y: saw.y + saw.h / 2 },
    { x: quarry.x - 14, y: quarry.y - 12 },
  ];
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
  return n.interlockings.map(
    (box) => signalBoxPlacement(box) ?? blockPostPlacement(box) ?? box.point,
  );
}

const pathLength = (points: Point[]) =>
  points
    .slice(1)
    .reduce(
      (t, b, i) => t + Math.hypot(b.x - points[i].x, b.y - points[i].y),
      0,
    );

const nearRoad = (p: Point) => {
  const q = nearestRoadPoint(p);
  return Math.hypot(q.x - p.x, q.y - p.y) <= ROAD_REACH;
};

function wardenPath(n: Network, target: Point, rear: Point): Point[] {
  const options = [true, false]
    .map((forward) => wardenWalk(n, target, forward, nearRoad))
    .filter((lane) => lane.length)
    .map((lane) => [rear, ...lane, nearestRoadPoint(lane[lane.length - 1])]);
  const rank = (p: Point[]) =>
    pathLength(p) + (nearRoad(p[p.length - 2]) ? 0 : 1e6);
  options.sort((a, b) => rank(a) - rank(b));
  return options[0] ?? [];
}

function roadCandidates(p: Point): Point[] {
  return LANDSCAPE_ROADS.flatMap((road) =>
    Array.from({ length: road.length / 2 - 1 }, (_, i) =>
      nearestOnSegment(
        p,
        { x: road[i * 2], y: road[i * 2 + 1] },
        { x: road[i * 2 + 2], y: road[i * 2 + 3] },
      ),
    ),
  );
}

function apronCandidates(p: Point): Point[] {
  return DEPOT_APRON.map((a, i) =>
    nearestOnSegment(p, a, DEPOT_APRON[(i + 1) % DEPOT_APRON.length]),
  );
}

function sameSide(n: Network, rear: Point) {
  return [...roadCandidates(rear), ...apronCandidates(rear)]
    .map((c) => ({ c, d: Math.hypot(c.x - rear.x, c.y - rear.y) }))
    .filter(({ d }) => d <= MAX_SAME_SIDE)
    .sort((a, b) => a.d - b.d)
    .find(({ c }) => !trackHits(n, rear, c).length)?.c;
}

function footpath(n: Network, target: Point): AccessPath {
  const rear = rearPoint(n, target),
    near = sameSide(n, rear);
  if (near) return { points: [near, rear], width: FOOTPATH_WIDTH };
  const road = nearestRoadPoint(rear);
  if (Math.hypot(road.x - rear.x, road.y - rear.y) <= MAX_FOOTPATH)
    return { points: [road, rear], width: FOOTPATH_WIDTH };
  return { points: wardenPath(n, target, rear), width: FOOTPATH_WIDTH };
}

export const accessPaths = networkMemo((n: Network): AccessPath[] => [
  ...driveTargets(n).map((t) => {
    const road = nearestRoadPoint(t);
    return { points: [road, intoYard(n, road, t)], width: DRIVE_WIDTH };
  }),
  ...interlockingTargets(n)
    .map((t) => footpath(n, t))
    .filter((p) => p.points.length > 1),
]);
