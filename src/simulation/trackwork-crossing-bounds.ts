import type { Point, TrackEdge } from '../shared/types';
import { bezier } from './geometry';

export type Box = { x0: number; y0: number; x1: number; y1: number };
export type Chunk = Box & { start: number; end: number };
export type PreparedEdge = {
  edge: TrackEdge;
  points: Point[];
  chunks: Chunk[];
  box: Box;
};

const CHUNK_SEGMENTS = 16;

export function boxesApart(a: Box, b: Box) {
  return a.x1 < b.x0 || b.x1 < a.x0 || a.y1 < b.y0 || b.y1 < a.y0;
}

export function segmentBox(points: Point[], i: number): Box {
  const p = points[i - 1],
    q = points[i];
  return {
    x0: Math.min(p.x, q.x),
    y0: Math.min(p.y, q.y),
    x1: Math.max(p.x, q.x),
    y1: Math.max(p.y, q.y),
  };
}

function enclose(points: Point[], from: number, to: number): Box {
  const box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  for (let i = from; i <= to; i++) {
    box.x0 = Math.min(box.x0, points[i].x);
    box.y0 = Math.min(box.y0, points[i].y);
    box.x1 = Math.max(box.x1, points[i].x);
    box.y1 = Math.max(box.y1, points[i].y);
  }
  return box;
}

function chunksOf(points: Point[]): Chunk[] {
  const chunks: Chunk[] = [];
  for (let start = 1; start < points.length; start += CHUNK_SEGMENTS) {
    const end = Math.min(points.length, start + CHUNK_SEGMENTS);
    chunks.push({ ...enclose(points, start - 1, end - 1), start, end });
  }
  return chunks;
}

export function prepareEdge(edge: TrackEdge): PreparedEdge {
  const points = edge.geometry.samples.map((s) =>
    bezier(edge.geometry.segments[s.segment], s.t),
  );
  return {
    edge,
    points,
    chunks: chunksOf(points),
    box: enclose(points, 0, points.length - 1),
  };
}
