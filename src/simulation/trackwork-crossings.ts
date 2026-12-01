import type { Point, TrackCrossing, TrackEdge } from '../shared/types';
import { bezier, sample } from './geometry';
import {
  SWITCH_MARGIN,
  cross,
  intersection,
  sub,
} from './trackwork-primitives';

type Crossed = { a: TrackEdge; b: TrackEdge; da: number; db: number };

function samplePoints(edge: TrackEdge) {
  return edge.geometry.samples.map((s) =>
    bezier(edge.geometry.segments[s.segment], s.t),
  );
}

function boundsApart(pa: Point[], pb: Point[], ai: number, bi: number) {
  return (
    Math.max(pa[ai - 1].x, pa[ai].x) < Math.min(pb[bi - 1].x, pb[bi].x) ||
    Math.max(pb[bi - 1].x, pb[bi].x) < Math.min(pa[ai - 1].x, pa[ai].x) ||
    Math.max(pa[ai - 1].y, pa[ai].y) < Math.min(pb[bi - 1].y, pb[bi].y) ||
    Math.max(pb[bi - 1].y, pb[bi].y) < Math.min(pa[ai - 1].y, pa[ai].y)
  );
}

function refineCrossing(crossed: Crossed) {
  const { a, b } = crossed;
  for (let k = 0; k < 6; k++) {
    const p = sample(a.geometry, crossed.da),
      q = sample(b.geometry, crossed.db),
      u = { x: Math.cos(p.angle), y: Math.sin(p.angle) },
      v = { x: Math.cos(q.angle), y: Math.sin(q.angle) },
      det = cross(u, v);
    if (Math.abs(det) < 1e-6) break;
    const difference = sub(p, q);
    crossed.da -= cross(difference, v) / det;
    crossed.db -= cross(difference, u) / det;
  }
}

function nearEdgeEnd({ a, b, da, db }: Crossed) {
  return (
    da < 2 || db < 2 || da > a.geometry.length - 2 || db > b.geometry.length - 2
  );
}

function member(
  edge: TrackEdge,
  distance: number,
  half: number,
  angle: number,
) {
  return {
    edgeId: edge.id,
    distance,
    low: Math.max(0, distance - half),
    high: Math.min(edge.geometry.length, distance + half),
    angle,
  };
}

function recordCrossing(crossed: Crossed, result: TrackCrossing[]) {
  const { a, b, da, db } = crossed;
  const p = sample(a.geometry, da),
    q = sample(b.geometry, db);
  if (
    Math.hypot(p.x - q.x, p.y - q.y) > 0.02 ||
    result.some((c) => Math.hypot(c.point.x - p.x, c.point.y - p.y) < 0.5)
  )
    return;
  const sine = Math.abs(Math.sin(p.angle - q.angle));
  if (sine < 0.1)
    throw Error('Zu flache Kreuzung: besondere Bauform erforderlich.');
  const half = 3 / sine + SWITCH_MARGIN;
  result.push({
    id: `K${String(result.length + 1).padStart(2, '0')}`,
    name: 'Kreuzung Werksverbindung',
    point: { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 },
    members: [member(a, da, half, p.angle), member(b, db, half, q.angle)],
  });
}

function crossingsBetween(a: TrackEdge, b: TrackEdge, result: TrackCrossing[]) {
  const sa = a.geometry.samples,
    sb = b.geometry.samples;
  const pa = samplePoints(a),
    pb = samplePoints(b);
  for (let ai = 1; ai < sa.length; ai++)
    for (let bi = 1; bi < sb.length; bi++) {
      if (boundsApart(pa, pb, ai, bi)) continue;
      const hit = intersection(pa[ai - 1], pa[ai], pb[bi - 1], pb[bi]);
      if (!hit) continue;
      const crossed: Crossed = {
        a,
        b,
        da:
          sa[ai - 1].distance + hit.t * (sa[ai].distance - sa[ai - 1].distance),
        db:
          sb[bi - 1].distance + hit.u * (sb[bi].distance - sb[bi - 1].distance),
      };
      refineCrossing(crossed);
      if (!nearEdgeEnd(crossed)) recordCrossing(crossed, result);
    }
}

export function findCrossingsIn(edges: TrackEdge[]): TrackCrossing[] {
  const result: TrackCrossing[] = [];
  for (let i = 0; i < edges.length; i++)
    for (let j = i + 1; j < edges.length; j++)
      crossingsBetween(edges[i], edges[j], result);
  return result;
}
