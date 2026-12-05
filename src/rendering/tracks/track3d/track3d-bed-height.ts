import type { Network, Point } from '../../../shared/types';
import { offsetSample } from '../../../simulation/geometry';
import { RAIL_LEVEL } from '../../track-style';
import { trackBedPlan } from '../track-bed-model';
import { BALLAST } from './track3d-profile';
import { insideFill } from './track3d-station-fill';
import { networkMemo } from './track3d-network-memo';
import { plateauHeight, YARD_TOP } from '../../terrain/yard-plateaus';

type Line = {
  points: Point[];
  crest: number;
  box: [number, number, number, number];
};
const REACH = 4;

const bedLines = networkMemo((n: Network): Line[] => {
  const built = trackBedPlan(n)
    .filter((s) => s.alpha >= 1)
    .map((s) => {
      const count = Math.max(1, Math.ceil((s.high - s.low) / 1)),
        points = Array.from({ length: count + 1 }, (_, i) =>
          offsetSample(s.geometry, s.low + ((s.high - s.low) * i) / count, 0),
        ),
        xs = points.map((p) => p.x),
        ys = points.map((p) => p.y);
      return {
        points,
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

function distance(line: Line, p: Point) {
  let best = Infinity;
  for (let i = 1; i < line.points.length; i++) {
    const a = line.points[i - 1],
      b = line.points[i],
      dx = b.x - a.x,
      dy = b.y - a.y,
      t = Math.max(
        0,
        Math.min(
          1,
          ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1),
        ),
      );
    best = Math.min(best, Math.hypot(p.x - a.x - dx * t, p.y - a.y - dy * t));
  }
  return best;
}

export function bedProfileHeight(lateral: number, crest: number) {
  const top = RAIL_LEVEL + BALLAST.surface,
    run = top * BALLAST.slope;
  if (lateral <= crest) return top;
  return Math.max(0, top - ((lateral - crest) / run) * top);
}

export function bedHeight(n: Network, p: Point) {
  let height = Math.max(
    insideFill(n, p) ? RAIL_LEVEL + BALLAST.surface : 0,
    plateauHeight(n, p),
  );
  for (const line of bedLines(n)) {
    const [x0, y0, x1, y1] = line.box;
    if (p.x < x0 || p.x > x1 || p.y < y0 || p.y > y1) continue;
    height = Math.max(height, bedProfileHeight(distance(line, p), line.crest));
  }
  return height;
}

export function onSandPlanum(n: Network, p: Point) {
  if (insideFill(n, p) || plateauHeight(n, p) >= YARD_TOP) return true;
  return bedLines(n).some((line) => {
    const [x0, y0, x1, y1] = line.box;
    if (p.x < x0 || p.x > x1 || p.y < y0 || p.y > y1) return false;
    return line.crest === BALLAST.crest.sand && distance(line, p) <= line.crest;
  });
}
