import type { Network, Point } from '../shared/types';
import { BALLAST } from './tracks/track3d/track3d-profile';
import { edgeBedKind } from './tracks/track-bed-model';

export const STEP = 4;
const OUTSIDE_BED = 1;

export type Hit = { y: number; reach: number; slope: number };
export type Scan = (x: number) => Hit[];

export function trackReaches(n: Network) {
  return Object.values(n.edges).map(
    (e) => BALLAST.crest[edgeBedKind(e.id, n)] + OUTSIDE_BED,
  );
}

export function trackScan(tracks: Point[][], reaches: number[]): Scan {
  const boxes = tracks.map((t, k) => ({
    t,
    reach: reaches[k],
    low: Math.min(...t.map((p) => p.x)),
    high: Math.max(...t.map((p) => p.x)),
  }));
  const cache = new Map<number, Hit[]>();
  return (x) => {
    const known = cache.get(x);
    if (known) return known;
    const ys: Hit[] = [];
    for (const { t, reach, low, high } of boxes) {
      if (x < low || x > high) continue;
      for (let i = 1; i < t.length; i++) {
        const a = t[i - 1],
          b = t[i];
        if ((a.x - x) * (b.x - x) > 0 || a.x === b.x) continue;
        const slope = (b.y - a.y) / (b.x - a.x);
        ys.push({ y: a.y + slope * (x - a.x), reach, slope });
      }
    }
    cache.set(x, ys);
    return ys;
  };
}
