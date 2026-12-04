import { turnoutTrackAnchors } from './turnout-track-anchors';
import type { Network, Point, Switch, TurnoutLayout } from '../../shared/types';
import { outward, TRACK_GAUGE } from '../../simulation/trackwork';

export const FROG_REACH = 4.5;
export const FROG_GROOVE = 0.085;
const HALF = TRACK_GAUGE / 2;
export const FROG_PROFILE = {
  core: { width: 0.24, head: 0.14 },
  wing: { width: 0.14, head: 0.075 },
  guard: { width: 0.12, head: 0.045 },
} as const;
const SEPARATION =
  (FROG_PROFILE.core.width + FROG_PROFILE.wing.width) / 2 + FROG_GROOVE;
type Context = { n: Network; sw: Switch; t: TurnoutLayout };
export type FrogRail = {
  kind: 'core' | 'wing' | 'guard';
  branch: number;
  points: Point[];
};

function at(c: Context, branch: number, along: number, offset: number) {
  return outward(
    c.n.edges[c.sw.branches[branch]],
    c.sw.nodeId,
    c.t.frogDistances[branch] + along,
    offset,
  );
}
const inner = (c: Context, branch: number) =>
  (branch === 0 ? c.t.side : -c.t.side) * HALF;
const sign = (c: Context, branch: number) =>
  branch === 0 ? c.t.side : -c.t.side;
function samples(low: number, high: number, fn: (d: number) => Point) {
  const count = Math.ceil((high - low) / 0.2);
  return Array.from({ length: count + 1 }, (_, i) =>
    fn(low + ((high - low) * i) / count),
  );
}

function wing(c: Context, branch: number): FrogRail {
  const other = 1 - branch,
    s = sign(c, branch);
  return {
    kind: 'wing',
    branch,
    points: [
      ...samples(-FROG_REACH - 0.25, -0.75, (d) =>
        at(c, branch, d, inner(c, branch)),
      ),
      at(c, branch, -0.25, inner(c, branch) + s * 0.12),
      ...samples(0.35, 1.6, (d) =>
        at(c, other, d, inner(c, other) + s * SEPARATION),
      ),
      at(c, other, 2, inner(c, other) + s * (SEPARATION + 0.12)),
    ],
  };
}

function guard(c: Context, branch: number): FrogRail {
  const s = sign(c, branch),
    offset =
      -inner(c, branch) +
      s * ((0.24 + FROG_PROFILE.guard.width) / 2 + FROG_GROOVE);
  return {
    kind: 'guard',
    branch,
    points: [
      at(c, branch, -2.2, offset + s * 0.12),
      ...samples(-1.85, 1.85, (d) => at(c, branch, d, offset)),
      at(c, branch, 2.2, offset + s * 0.12),
    ],
  };
}

function nose(c: Context, width: number): Point[] {
  return [
    { ...c.t.frog },
    at(c, 0, 1.1, inner(c, 0) - (c.t.side * width) / 2),
    at(c, 1, 1.1, inner(c, 1) + (c.t.side * width) / 2),
  ];
}

export function frogModel(n: Network, sw: Switch) {
  const c: Context = {
    n,
    sw,
    t: n.turnouts.find((t) => t.switchId === sw.id)!,
  };
  const rails = [0, 1].flatMap((branch): FrogRail[] => [
    {
      kind: 'core',
      branch,
      points: samples(1.05, FROG_REACH + 0.25, (d) =>
        at(c, branch, d, inner(c, branch)),
      ),
    },
    wing(c, branch),
    guard(c, branch),
  ]);
  return {
    rails,
    nose: nose(c, 0.12),
    head: nose(c, 0.055),
    tip: turnoutTrackAnchors(n, sw).frog,
  };
}

export function frogContactBand(
  points: Point[],
  low: number,
  high: number,
): Point[] {
  const offset = (distance: number) =>
    points.map((p, i) => {
      const a = points[Math.max(0, i - 1)],
        b = points[Math.min(points.length - 1, i + 1)];
      const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      return {
        x: p.x - ((b.y - a.y) / length) * distance,
        y: p.y + ((b.x - a.x) / length) * distance,
      };
    });
  return [...offset(low), ...offset(high).reverse()];
}
