import { networkLevel } from '../../levels/catalog';
import type { Network } from '../../shared/types';
import { memoByNetwork } from '../tracks/track3d/track3d-network-memo';
import type { Point } from '../../shared/types';
import type { River } from '../../levels/terrain';
export const riverOuter = (river: River) =>
  river.waterHalf + river.bank + river.shore;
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

export function riverSamples({ curves, step }: River): RiverSample[] {
  if (!curves.length) return [];
  if (
    !Number.isFinite(step) ||
    step <= 0 ||
    curves.some((c) => c.length !== 8 || !c.every(Number.isFinite))
  )
    throw Error('Ungültiger Flusslauf');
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

export function riverProfile(offset: number, river: River) {
  const o = Math.abs(offset),
    edge = river.waterHalf,
    top = edge + river.bank,
    slope = Math.min(3, edge / 2);
  if (o <= edge - slope) return river.bed;
  if (o <= edge)
    return river.bed + ((o - edge + slope) / slope) * (river.water - river.bed);
  if (o <= top) return river.water * (1 - (o - edge) / river.bank);
  return 0;
}

export function riverDistance(p: Point, samples: RiverSample[]) {
  let best = Infinity;
  for (const s of samples)
    best = Math.min(best, Math.hypot(p.x - s.x, p.y - s.y));
  return best;
}

export function riverCourses(rivers: readonly River[]) {
  return rivers
    .map((river) => {
      const { waterHalf, shore, bank, bed, water } = river;
      if (
        ![waterHalf, shore, bank, bed, water].every(Number.isFinite) ||
        waterHalf <= 0 ||
        shore <= 0 ||
        bank <= 0 ||
        bed >= water
      )
        throw Error('Ungültiges Flussprofil');
      return { river, samples: riverSamples(river) };
    })
    .filter(({ samples }) => samples.length >= 2 && samples.at(-1)!.along > 0);
}
export const terrainRivers = memoByNetwork((n: Network) =>
  riverCourses(networkLevel(n)?.map.terrain.rivers ?? []),
);
