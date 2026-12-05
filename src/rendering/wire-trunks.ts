import type { Point } from '../shared/types';
import { point } from './modular/assembly';
import { STEP } from './wire-track-scan';
import type { Scan } from './wire-track-scan';
import type { Lane } from './wire-lane';

const BRANCH = 3;
const MIN_GAP = 4;
const LOOKAHEAD = 4;
const CLEAR = 1.7;
const SLEW = 1;
const REACH = 80;

export type TrunkTarget = { approach: Point; end: Point };
type Gap = {
  lo: number;
  hi: number;
  index: number;
  open: boolean;
  reach: number;
  hiReach: number;
};
function gapAt(scan: Scan, x: number, y: number, lane: Lane, dir: number) {
  const base = lane.at(x),
    bounds = [
      { y: base, reach: 0 },
      ...scan(x)
        .filter((v) => dir * (v.y - base) > 0.5)
        .sort((a, b) => dir * (a.y - b.y)),
      { y: base + dir * REACH, reach: 0 },
    ];
  let i = 0;
  while (i < bounds.length - 2 && dir * (y - bounds[i + 1].y) >= 0) i++;
  return {
    lo: bounds[i].y,
    hi: bounds[i + 1].y,
    index: i,
    open: i === bounds.length - 2,
    reach: bounds[i].reach,
    hiReach: bounds[i + 1].reach,
  };
}

function aim(gap: Gap, dir: number, near: number) {
  const low = gap.lo + dir * gap.reach;
  if (gap.open) return low;
  const high = gap.hi - dir * gap.hiReach;
  if (dir * (high - low) <= 0) return (gap.lo + gap.hi) / 2;
  return Math.abs(near - low) <= Math.abs(near - high) ? low : high;
}

function settle(gap: Gap, y: number, dir: number) {
  const target = aim(gap, dir, y),
    slewed = y + Math.max(-SLEW, Math.min(SLEW, target - y)),
    low = gap.lo + dir * CLEAR,
    high = gap.open ? Infinity * dir : gap.hi - dir * CLEAR;
  const [a, b] = [low, high].sort((p, q) => p - q);
  return Math.max(a, Math.min(b, slewed));
}

const narrow = (gap: Gap, dir: number) =>
  !gap.open && dir * (gap.hi - gap.lo) < MIN_GAP;

type Walk = { scan: Scan; lane: Lane; dir: number };

function holds(xs: number[], i: number, y: number, w: Walk) {
  return xs.slice(i, i + LOOKAHEAD).every((x) => {
    const gap = gapAt(w.scan, x, y, w.lane, w.dir);
    return gap.index > 0 && !narrow(gap, w.dir);
  });
}

function landing(xs: number[], i: number, from: Gap, w: Walk) {
  let gap = from;
  while (gap.index > 0) {
    gap = gapAt(w.scan, xs[i], gap.lo - w.dir * 0.01, w.lane, w.dir);
    const y = aim(gap, w.dir, gap.hi);
    if (gap.index > 0 && holds(xs, i, y, w)) return y;
  }
  return null;
}

function walk(xs: number[], start: number, w: Walk) {
  const out: Point[] = [];
  let y = start;
  for (let i = 0; i < xs.length; i++) {
    const gap = gapAt(w.scan, xs[i], y, w.lane, w.dir);
    if (!gap.index) return [...out, w.lane.point(out.at(-1)?.x ?? xs[i])];
    y = settle(gap, y, w.dir);
    out.push(point(xs[i], y));
    if (i + 1 >= xs.length || holds(xs, i + 1, y, w)) continue;
    const next = landing(xs, i, gap, w);
    if (next === null) return [...out, w.lane.point(xs[i])];
    y = next;
    out.push(point(xs[i], y));
  }
  return out;
}

function stations(from: number, to: number) {
  const sign = Math.sign(to - from) || 1,
    first = from + sign * BRANCH,
    xs: number[] = [];
  let x = (sign > 0 ? Math.ceil : Math.floor)(first / STEP) * STEP;
  while (sign * (to - x) > 0.5) {
    xs.push(x);
    x += sign * STEP;
  }
  return [...xs, to];
}

function trunk(
  source: Point,
  lane: Lane,
  target: TrunkTarget,
  scan: Scan,
): Point[] | null {
  const dir = Math.sign(target.approach.y - lane.at(target.approach.x)) || 1,
    w = { scan, lane, dir };
  if (!gapAt(scan, target.approach.x, target.approach.y, lane, dir).index)
    return null;
  const path = walk(
    stations(target.approach.x, source.x),
    target.approach.y,
    w,
  ).reverse();
  return [
    source,
    lane.point(source.x),
    ...lane.leg(source.x, path[0].x),
    ...path,
    target.approach,
    target.end,
  ];
}

export function trunkRoutes(
  source: Point,
  lane: Lane,
  targets: TrunkTarget[],
  scan: Scan,
): (Point[] | null)[] {
  return targets.map((t) => trunk(source, lane, t, scan));
}
