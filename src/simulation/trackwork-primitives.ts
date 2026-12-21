import type { Point, TrackEdge } from '../shared/types';
import { offsetSample } from './geometry';

export const TRACK_GAUGE = 1.435;
export const SWITCH_MARGIN = 5;
export const FOULING_SEPARATION = 3.5;

export const cross = (a: Point, b: Point) => a.x * b.y - a.y * b.x;
export const sub = (a: Point, b: Point) => ({ x: a.x - b.x, y: a.y - b.y });

export function intersection(a: Point, b: Point, c: Point, d: Point) {
  const ab = sub(b, a),
    cd = sub(d, c),
    det = cross(ab, cd);
  if (Math.abs(det) < 1e-10) return null;
  const t = cross(sub(c, a), cd) / det,
    u = cross(sub(c, a), ab) / det;
  if (t < 0 || t > 1 || u < 0 || u > 1) return null;
  return { point: { x: a.x + t * ab.x, y: a.y + t * ab.y }, t, u };
}

export function outward(
  edge: TrackEdge,
  nodeId: string,
  d: number,
  offset = 0,
) {
  const forward = edge.from === nodeId;
  const p = offsetSample(
    edge.geometry,
    forward ? d : edge.geometry.length - d,
    forward ? offset : -offset,
  );
  return { ...p, angle: p.angle + (forward ? 0 : Math.PI) };
}

export const DWW_STAGGER = 7.4;
