import type { Point } from '../../shared/types';
import { LANDSCAPE_RIVER } from '../landscape-layout';

export const RIVER = {
  waterHalf: 11,
  bed: -1.1,
  water: -0.45,
  bank: 2.8,
  shore: 4,
  step: 2,
};
export const riverOuter = RIVER.waterHalf + RIVER.bank + RIVER.shore;

export type RiverSample = Point & { nx: number; ny: number; along: number };

function bezier(c: number[], t: number): Point {
  const u = 1 - t;
  return {
    x:
      u ** 3 * c[0] +
      3 * u ** 2 * t * c[2] +
      3 * u * t ** 2 * c[4] +
      t ** 3 * c[6],
    y:
      u ** 3 * c[1] +
      3 * u ** 2 * t * c[3] +
      3 * u * t ** 2 * c[5] +
      t ** 3 * c[7],
  };
}

function densePoints(curves: number[][]) {
  const points: Point[] = [];
  curves.forEach((c, k) => {
    for (let i = k ? 1 : 0; i <= 2000; i++) points.push(bezier(c, i / 2000));
  });
  return points;
}

function evenPoints(dense: Point[], step: number) {
  const points = [dense[0]];
  let carried = 0;
  for (let i = 1; i < dense.length; i++) {
    carried += Math.hypot(
      dense[i].x - dense[i - 1].x,
      dense[i].y - dense[i - 1].y,
    );
    if (carried >= step || i === dense.length - 1) {
      points.push(dense[i]);
      carried = 0;
    }
  }
  return points;
}

export function riverSamples(
  curves: number[][] = LANDSCAPE_RIVER,
  step = RIVER.step,
): RiverSample[] {
  const points = evenPoints(densePoints(curves), step);
  let along = 0;
  return points.map((p, i) => {
    const a = points[Math.max(0, i - 1)],
      b = points[Math.min(points.length - 1, i + 1)],
      dx = b.x - a.x,
      dy = b.y - a.y,
      length = Math.hypot(dx, dy) || 1;
    if (i) along += Math.hypot(p.x - points[i - 1].x, p.y - points[i - 1].y);
    return { x: p.x, y: p.y, nx: -dy / length, ny: dx / length, along };
  });
}

export function riverProfile(offset: number) {
  const o = Math.abs(offset),
    edge = RIVER.waterHalf,
    top = edge + RIVER.bank;
  if (o <= edge - 3) return RIVER.bed;
  if (o <= edge)
    return RIVER.bed + ((o - edge + 3) / 3) * (RIVER.water - RIVER.bed);
  if (o <= top) return RIVER.water * (1 - (o - edge) / RIVER.bank);
  return 0;
}

export function riverDistance(p: Point, samples = riverSamples()) {
  let best = Infinity;
  for (const s of samples)
    best = Math.min(best, Math.hypot(p.x - s.x, p.y - s.y));
  return best;
}
