import type { Network, Point } from '../../../shared/types';
import { offsetSample } from '../../../simulation/geometry';
import { groundLevel, heightAt } from '../../../simulation/track-height';
import { RAIL_LEVEL } from '../../track-style';
import { trackBedPlan } from '../track-bed-model';
import { BALLAST } from './track3d-profile';
import { insideFill } from './track3d-station-fill';
import { networkMemo } from './track3d-network-memo';
import { plateauHeight, YARD_TOP } from '../../terrain/yard-plateaus';

type Line = {
  points: Point[];
  heights: number[];
  crest: number;
  box: [number, number, number, number];
};
const REACH = 4;

const bedLines = networkMemo((n: Network): Line[] => {
  const built = trackBedPlan(n)
    .filter((s) => s.alpha >= 1)
    .map((s) => {
      const count = Math.max(1, Math.ceil((s.high - s.low) / 1)),
        at = (i: number) => s.low + ((s.high - s.low) * i) / count,
        points = Array.from({ length: count + 1 }, (_, i) =>
          offsetSample(s.geometry, at(i), 0),
        ),
        heights = points.map((_, i) => heightAt(s.geometry, at(i))),
        xs = points.map((p) => p.x),
        ys = points.map((p) => p.y);
      return {
        points,
        heights,
        crest: BALLAST.crest[s.kind],
        box: [
          Math.min(...xs) - REACH,
          Math.min(...ys) - REACH,
          Math.max(...xs) + REACH,
          Math.max(...ys) + REACH,
        ] as Line['box'],
      };
    });
  return built;
});

function segmentDistance(a: Point, b: Point, p: Point) {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    t = Math.max(
      0,
      Math.min(
        1,
        ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1),
      ),
    );
  return Math.hypot(p.x - a.x - dx * t, p.y - a.y - dy * t);
}

const CELL = 8;
const cellKey = (cx: number, cy: number) => cx * 100003 + cy;

function influence() {
  const top = RAIL_LEVEL + BALLAST.surface;
  return Math.max(...Object.values(BALLAST.crest)) + top * BALLAST.slope;
}

const segmentIndex = networkMemo((n: Network) => {
  const cells = new Map<number, number[]>(),
    reach = influence();
  bedLines(n).forEach((line, l) => {
    for (let i = 1; i < line.points.length; i++) {
      const a = line.points[i - 1],
        b = line.points[i];
      for (
        let cx = Math.floor((Math.min(a.x, b.x) - reach) / CELL);
        cx <= Math.floor((Math.max(a.x, b.x) + reach) / CELL);
        cx++
      )
        for (
          let cy = Math.floor((Math.min(a.y, b.y) - reach) / CELL);
          cy <= Math.floor((Math.max(a.y, b.y) + reach) / CELL);
          cy++
        ) {
          const key = cellKey(cx, cy),
            list = cells.get(key);
          if (list) list.push(l, i);
          else cells.set(key, [l, i]);
        }
    }
  });
  return cells;
});

function nearest(n: Network, p: Point) {
  const lines = bedLines(n),
    best = new Map<number, number>(),
    level = new Map<number, number>(),
    list =
      segmentIndex(n).get(
        cellKey(Math.floor(p.x / CELL), Math.floor(p.y / CELL)),
      ) ?? [];
  for (let k = 0; k < list.length; k += 2) {
    const line = lines[list[k]],
      d = segmentDistance(
        line.points[list[k + 1] - 1],
        line.points[list[k + 1]],
        p,
      );
    if (d < (best.get(list[k]) ?? Infinity)) {
      best.set(list[k], d);
      level.set(list[k], line.heights[list[k + 1]]);
    }
  }
  return { best, level };
}

export function bedProfileHeight(lateral: number, crest: number) {
  const top = RAIL_LEVEL + BALLAST.surface,
    run = top * BALLAST.slope;
  if (lateral <= crest) return top;
  return Math.max(0, top - ((lateral - crest) / run) * top);
}

export function bedHeight(n: Network, p: Point) {
  const ground = groundLevel(n, p),
    flat = Math.max(
      insideFill(n, p) ? RAIL_LEVEL + BALLAST.surface : 0,
      plateauHeight(n, p),
    );
  const lines = bedLines(n),
    { best, level } = nearest(n, p);
  let track = -Infinity;
  for (const [l, d] of best) {
    const [x0, y0, x1, y1] = lines[l].box;
    if (p.x < x0 || p.x > x1 || p.y < y0 || p.y > y1) continue;
    track = Math.max(
      track,
      level.get(l)! + bedProfileHeight(d, lines[l].crest),
    );
  }
  if (track === -Infinity) return ground + flat;
  return flat > 0 ? Math.max(track, ground + flat) : track;
}

export function onSandPlanum(n: Network, p: Point) {
  if (insideFill(n, p) || plateauHeight(n, p) >= YARD_TOP) return true;
  const lines = bedLines(n);
  return [...nearest(n, p).best].some(([l, d]) => {
    const [x0, y0, x1, y1] = lines[l].box;
    if (p.x < x0 || p.x > x1 || p.y < y0 || p.y > y1) return false;
    return lines[l].crest === BALLAST.crest.sand && d <= lines[l].crest;
  });
}
