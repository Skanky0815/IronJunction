import type { Point } from '../shared/types';
import { point } from './modular/assembly';
import { STEP } from './wire-track-scan';
import type { Hit, Scan } from './wire-track-scan';

const SLEW = 1;
const DIVERGE = 0.04;

export type Lane = {
  at: (x: number) => number;
  point: (x: number) => Point;
  leg: (from: number, to: number) => Point[];
};

function nearest(hits: Hit[], y: number, side: number) {
  return hits
    .filter((h) => side * (h.y - y) > 0)
    .sort((a, b) => side * (a.y - b.y))[0];
}

function laneStep(hits: Hit[], y: number, toward: number, side: number) {
  const through = hits.filter((h) => toward * h.slope * side > -DIVERGE),
    upper = nearest(through, y, toward) ?? nearest(hits, y, toward),
    lower = nearest(through, y, -toward);
  let wanted = upper ? upper.y - toward * upper.reach : y;
  if (lower && toward * (wanted - lower.y) < lower.reach)
    wanted = upper ? (upper.y + lower.y) / 2 : lower.y + toward * lower.reach;
  return y + Math.max(-SLEW, Math.min(SLEW, wanted - y));
}

function laneGrid(source: Point, start: number, scan: Scan) {
  const toward = Math.sign(start - source.y) || -1,
    known = new Map<number, number>();
  return (x: number) => {
    const g = Math.round(x / STEP) * STEP,
      side = Math.sign(g - source.x);
    if (!side || side * (g - source.x) < STEP / 2) return start;
    if (known.has(g)) return known.get(g)!;
    let k = Math.ceil((side * source.x) / STEP) * STEP * side,
      y = start;
    while (side * (g - k) >= 0) {
      y = known.get(k) ?? laneStep(scan(k), y, toward, side);
      known.set(k, y);
      k += side * STEP;
    }
    return y;
  };
}

export function laneProfile(source: Point, start: number, scan: Scan): Lane {
  const grid = laneGrid(source, start, scan),
    at = (x: number) => (x === source.x ? start : grid(x));
  return {
    at,
    point: (x) => point(x, at(x)),
    leg: (from, to) => {
      const side = Math.sign(to - from),
        out: Point[] = [];
      if (!side) return out;
      let k = Math.floor((side * from) / STEP + 1) * STEP * side;
      for (; side * (to - k) > 0.5; k += side * STEP)
        out.push(point(k, grid(k)));
      return out;
    },
  };
}
