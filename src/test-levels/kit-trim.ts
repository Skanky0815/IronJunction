import { composite, line } from '../simulation/geometry';
import type {
  Consist,
  Cubic,
  GameState,
  Point,
  TrackEdge,
} from '../shared/types';

const MARGIN = 8;
const MIN_PIECE = 1;

const span = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y);

function towards(a: Point, b: Point, distance: number): Point {
  const k = distance / span(a, b);
  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
}

function straight(c: Cubic) {
  return line(c[0], c[3]).every((p, i) => span(p, c[i]) < 1e-6);
}

const clamp = (value: number, high: number) =>
  Math.max(0, Math.min(value, high));

function occupied(s: GameState, consists: Consist[]) {
  const length = (c: Consist) =>
    c.vehicleIds.reduce((sum, id) => sum + s.vehicles[id].length, 0);
  return {
    low: Math.min(...consists.map((c) => c.head - length(c))),
    high: Math.max(...consists.map((c) => c.head)),
  };
}

function cutSegments(edge: TrackEdge, low: number, high: number) {
  const segments = [...edge.geometry.segments];
  let start = 0;
  if (straight(segments[0])) {
    const [a, , , b] = segments[0];
    start = clamp(low - MARGIN, span(a, b) - MIN_PIECE);
    segments[0] = line(towards(a, b, start), b);
  }
  const last = segments.length - 1;
  if (straight(segments[last])) {
    const [a, , , b] = segments[last];
    const rest = edge.geometry.length - high - MARGIN;
    segments[last] = line(
      a,
      towards(b, a, clamp(rest, span(a, b) - MIN_PIECE)),
    );
  }
  return { segments, start };
}

const singleLeg = (consists: Consist[], edgeId: string) =>
  consists.every(
    (c) =>
      c.path.length === 1 &&
      c.path[0].edgeId === edgeId &&
      c.path[0].direction === 1,
  );

export function trimmedTrack(s: GameState, consists: Consist[]) {
  const ids = new Set(consists.flatMap((c) => c.path.map((l) => l.edgeId)));
  const edges = Object.values(s.network.edges).filter((e) => ids.has(e.id));
  if (edges.length !== 1 || !singleLeg(consists, edges[0].id))
    return { edges, consists };
  const { low, high } = occupied(s, consists);
  const { segments, start } = cutSegments(edges[0], low, high);
  const edge = { ...edges[0], geometry: composite(segments) };
  return {
    edges: [edge],
    consists: consists.map((c) => ({ ...c, head: c.head - start })),
  };
}
