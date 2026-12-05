import type { Network, Point, TrackEdge } from '../../shared/types';
import { sample } from '../../simulation/geometry';
import { nearestSample } from './track-index';

export const WARDEN_OFFSET = 5.5;
const STEP = 8;
const MAX_WALK = 1600;
const JOIN = 15;
const REAR = 6;
const CROWDED = 4;

type Anchor = { edge: TrackEdge; distance: number; side: number; gap: number };

export function nearestTrack(n: Network, p: Point): Anchor {
  const { sample: q, gap } = nearestSample(n, p),
    nx = -Math.sin(q.angle),
    ny = Math.cos(q.angle),
    side = (p.x - q.x) * nx + (p.y - q.y) * ny >= 0 ? 1 : -1;
  return { edge: q.edge, distance: q.distance, side, gap };
}

export function rearPoint(n: Network, p: Point) {
  const a = nearestTrack(n, p),
    q = sample(a.edge.geometry, a.distance);
  return {
    x: p.x - Math.sin(q.angle) * a.side * REAR,
    y: p.y + Math.cos(q.angle) * a.side * REAR,
  };
}

function lanePoint(edge: TrackEdge, distance: number, side: number) {
  const q = sample(edge.geometry, distance);
  return {
    x: q.x - Math.sin(q.angle) * side * WARDEN_OFFSET,
    y: q.y + Math.cos(q.angle) * side * WARDEN_OFFSET,
  };
}

function nextEdge(n: Network, edge: TrackEdge, forward: boolean) {
  const node = forward ? edge.to : edge.from,
    end = sample(edge.geometry, forward ? edge.geometry.length : 0),
    heading = forward ? end.angle : end.angle + Math.PI;
  let best: { edge: TrackEdge; forward: boolean; score: number } | null = null;
  for (const other of Object.values(n.edges)) {
    if (other === edge || (other.from !== node && other.to !== node)) continue;
    const ahead = other.from === node,
      start = sample(other.geometry, ahead ? 0 : other.geometry.length),
      angle = ahead ? start.angle : start.angle + Math.PI,
      score = Math.cos(angle - heading);
    if (!best || score > best.score)
      best = { edge: other, forward: ahead, score };
  }
  return best && best.score > 0.9 ? best : null;
}

type Walk = {
  edge: TrackEdge;
  forward: boolean;
  distance: number;
  side: number;
};

function stepWalk(n: Network, w: Walk): Walk | null {
  const next = w.distance + (w.forward ? STEP : -STEP);
  if (next >= 0 && next <= w.edge.geometry.length)
    return { ...w, distance: next };
  const follow = nextEdge(n, w.edge, w.forward);
  if (!follow) return null;
  const side = follow.forward === w.forward ? w.side : -w.side;
  return {
    edge: follow.edge,
    forward: follow.forward,
    distance: follow.forward ? 0 : follow.edge.geometry.length,
    side,
  };
}

export function wardenWalk(
  n: Network,
  start: Point,
  forward: boolean,
  done: (p: Point) => boolean,
) {
  const a = nearestTrack(n, start);
  let walk: Walk | null = { ...a, forward },
    travelled = 0;
  const points: Point[] = [];
  while (walk && travelled < MAX_WALK) {
    const p = lanePoint(walk.edge, walk.distance, walk.side);
    if (nearestTrack(n, p).gap < CROWDED) break;
    if (travelled >= JOIN) points.push(p);
    if (travelled >= JOIN && done(p)) break;
    walk = stepWalk(n, walk);
    travelled += STEP;
  }
  return points;
}
