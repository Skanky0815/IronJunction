import { memoByNetwork } from '../tracks/track3d/track3d-network-memo';
import type { Network, Point, TrackEdge } from '../../shared/types';
import { sample } from '../../simulation/geometry';

export type TrackSample = Point & {
  edge: TrackEdge;
  distance: number;
  angle: number;
};
export type EdgeLine = {
  edge: TrackEdge;
  points: TrackSample[];
  box: [number, number, number, number];
};

const STEP = 2;
const CELL = 24;

const key = (x: number, y: number) =>
  `${Math.floor(x / CELL)}:${Math.floor(y / CELL)}`;

export const edgeLines = memoByNetwork((n: Network): EdgeLine[] =>
  Object.values(n.edges).map((edge) => {
    const count = Math.max(1, Math.ceil(edge.geometry.length / STEP)),
      points = Array.from({ length: count + 1 }, (_, i) => {
        const distance = (edge.geometry.length * i) / count;
        return { ...sample(edge.geometry, distance), edge, distance };
      }),
      xs = points.map((p) => p.x),
      ys = points.map((p) => p.y);
    return {
      edge,
      points,
      box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)],
    };
  }),
);

const sampleGrid = memoByNetwork((n: Network) => {
  const grid = new Map<string, TrackSample[]>();
  for (const line of edgeLines(n))
    for (const p of line.points) {
      const k = key(p.x, p.y);
      grid.set(k, [...(grid.get(k) ?? []), p]);
    }
  return grid;
});

export function nearestSample(n: Network, p: Point) {
  const grid = sampleGrid(n),
    cx = Math.floor(p.x / CELL),
    cy = Math.floor(p.y / CELL);
  let best: TrackSample | null = null,
    gap = Infinity;
  for (let r = 0; r < 60 && (!best || (r - 1) * CELL < gap); r++)
    for (let i = -r; i <= r; i++)
      for (let j = -r; j <= r; j++) {
        if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue;
        for (const q of grid.get(`${cx + i}:${cy + j}`) ?? []) {
          const d = Math.hypot(q.x - p.x, q.y - p.y);
          if (d < gap) [best, gap] = [q, d];
        }
      }
  return { sample: best!, gap };
}

function intersection(a: Point, b: Point, c: Point, d: Point) {
  const rx = b.x - a.x,
    ry = b.y - a.y,
    sx = d.x - c.x,
    sy = d.y - c.y,
    den = rx * sy - ry * sx;
  if (!den) return;
  const t = ((c.x - a.x) * sy - (c.y - a.y) * sx) / den,
    u = ((c.x - a.x) * ry - (c.y - a.y) * rx) / den;
  if (t >= 0 && t <= 1 && u >= 0 && u <= 1)
    return { x: a.x + t * rx, y: a.y + t * ry, u };
}

export function trackHits(
  n: Network,
  a: Point,
  b: Point,
  exact = false,
): TrackSample[] {
  const hits: TrackSample[] = [];
  for (const { points, box } of edgeLines(n)) {
    if (
      Math.max(a.x, b.x) < box[0] ||
      Math.min(a.x, b.x) > box[2] ||
      Math.max(a.y, b.y) < box[1] ||
      Math.min(a.y, b.y) > box[3]
    )
      continue;
    for (let i = 1; i < points.length; i++) {
      const c = points[i - 1],
        d = points[i];
      const hit = intersection(a, b, c, d);
      if (!hit) continue;
      hits.push(exact ? interpolateHit(c, d, hit) : d);
    }
  }
  return hits;
}
function interpolateHit(
  c: TrackSample,
  d: TrackSample,
  hit: Point & { u: number },
): TrackSample {
  const distance = c.distance + hit.u * (d.distance - c.distance);
  return {
    x: hit.x,
    y: hit.y,
    angle: sample(d.edge.geometry, distance).angle,
    edge: d.edge,
    distance,
  };
}
