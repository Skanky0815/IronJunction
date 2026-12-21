import type { Network, Point, Switch, TrackEdge } from '../../shared/types';
import { outward } from '../../simulation/trackwork';
import { switchGeometryKey } from './track3d/track3d-network-memo';
import { buildProfiles, WING } from './slip/slip-profiles';
import type { JunctionModel } from './slip/slip-profiles';
import { switchTongues } from './slip/slip-tongues';
import type { SlipSwitch } from './slip/slip-tongues';
import type { RouteId, SlipRoute } from './slip/slip-routes';
import { findFrog, frogGuides } from './slip/dww-model';
import { slipSwitchIds } from './slip/slip-map-frame';
import type { Frog } from './slip/dww-model';

import { scissorsGap } from './slip/scissors';

const STEP = 0.05;
const REACH = 45;
const TAIL = 1;

export type TurnoutJunction = JunctionModel & {
  switchId: string;
  ends: [number, number];
  frog: Frog;
};

function sampler(edge: TrackEdge, nodeId: string, end: number) {
  const count = Math.max(2, Math.ceil(end / STEP)),
    pts = Array.from({ length: count + 1 }, (_, i) =>
      outward(edge, nodeId, (end * i) / count),
    ),
    step = end / count;
  const at = (s: number) => {
    const f = Math.max(0, Math.min(count - 1e-9, s / step)),
      i = Math.floor(f);
    return { i, t: f - i };
  };
  return { pts, step, at };
}

function edgeRoute(
  edge: TrackEdge,
  nodeId: string,
  id: RouteId,
  end: number,
): SlipRoute {
  const { pts, step, at } = sampler(edge, nodeId, end);
  return {
    id,
    length: end,
    start: 0,
    point: (s) => {
      const { i, t } = at(s);
      return lerp(pts[i], pts[i + 1], t);
    },
    heading: (s) => {
      const { i } = at(s);
      return Math.atan2(pts[i + 1].y - pts[i].y, pts[i + 1].x - pts[i].x);
    },
    frame: polylineFrame(pts, step),
  };
}

const lerp = (a: Point, b: Point, t: number) => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
});

function segments(pts: Point[]) {
  const count = pts.length - 1,
    dx = new Float64Array(count),
    dy = new Float64Array(count),
    length = new Float64Array(count);
  for (let i = 0; i < count; i++) {
    dx[i] = pts[i + 1].x - pts[i].x;
    dy[i] = pts[i + 1].y - pts[i].y;
    length[i] = Math.hypot(dx[i], dy[i]) || 1;
  }
  return { dx, dy, length };
}

function polylineFrame(pts: Point[], step: number) {
  const { dx, dy, length } = segments(pts),
    a = pts[0],
    dir = Math.atan2(pts[1].y - a.y, pts[1].x - a.x),
    [cos, sin, last] = [Math.cos(dir), Math.sin(dir), pts.length - 2];
  return (p: Point) => {
    const guess = (p.x - a.x) * cos + (p.y - a.y) * sin,
      centre = Math.round(guess / step),
      from = Math.max(0, Math.min(last, centre - 16)),
      to = Math.max(0, Math.min(last, centre + 16));
    let s = guess,
      offset = 0,
      best = Infinity;
    for (let i = from; i <= to; i++) {
      const qx = p.x - pts[i].x,
        qy = p.y - pts[i].y,
        l = length[i],
        u = (qx * dx[i] + qy * dy[i]) / l,
        o = (-qx * dy[i] + qy * dx[i]) / l,
        d = Math.hypot(Math.max(0, Math.min(l, u)) - u, o);
      if (d < best) {
        s = i * step + u;
        offset = o;
        best = i === 0 || i === last ? Math.abs(o) : d;
      }
    }
    return { s, offset };
  };
}

function routes(n: Network, sw: Switch, ends: [number, number]) {
  return [
    edgeRoute(n.edges[sw.branches[0]], sw.nodeId, 'A', ends[0]),
    edgeRoute(n.edges[sw.branches[1]], sw.nodeId, 'C1', ends[1]),
  ];
}

function sideOf(a: SlipRoute, c: SlipRoute): 1 | -1 {
  return a.frame(c.point(Math.min(10, c.length))).offset >= 0 ? 1 : -1;
}

function frogOf(rs: SlipRoute[], side: 1 | -1) {
  return findFrog(
    { route: rs[1], side: -side as 1 | -1 },
    { route: rs[0], side },
  );
}

function probe(n: Network, sw: Switch) {
  const limit = sw.branches.map((id) =>
      Math.min(REACH, n.edges[id].geometry.length),
    ) as [number, number],
    rs = routes(n, sw, limit),
    side = sideOf(rs[0], rs[1]),
    frog = frogOf(rs, side);
  if (!frog) return null;
  const ends = [
    Math.min(limit[0], frog.sb + WING.nose + TAIL),
    Math.min(limit[1], frog.sa + WING.nose + TAIL),
  ] as [number, number];
  return { side, ends };
}

function branchEnds(n: Network, sw: Switch) {
  const end = (id: string) => {
    const edge = n.edges[id];
    const distances = scissorsGap(n, edge).map(({ low, high }) =>
      edge.from === sw.nodeId ? low : edge.geometry.length - high,
    );
    return distances.length ? Math.min(...distances) : undefined;
  };
  return { A: end(sw.branches[0]), C1: end(sw.branches[1]) };
}

function turnoutSpec(id: string, side: 1 | -1): SlipSwitch {
  return {
    id,
    stock: { route: 'A', at: 0, dir: 1 },
    curve: { route: 'C1', at: 0, dir: 1 },
    side,
  };
}
function build(
  n: Network,
  sw: Switch,
  limits: ReturnType<typeof branchEnds>,
): TurnoutJunction | null {
  const p = probe(n, sw);
  if (!p) return null;
  const rs = routes(n, sw, p.ends),
    frog = frogOf(rs, p.side)!,
    spec = turnoutSpec(sw.id, p.side),
    tongues = switchTongues(spec, rs);
  return {
    variant: 'ekw',
    switchId: sw.id,
    routes: rs,
    switches: [spec],
    tongues,
    profiles: buildProfiles(rs, tongues, frogGuides([frog]), limits),
    axis: rs[0].heading(0),
    grid: { start: 0, spacing: 0.65 },
    curved: (_, route) => route === 'C1',
    closed: (t, route) => (route === 'C1') === (t.route.id === 'C1'),
    ends: p.ends,
    frog,
  };
}

const cache = new Map<string, TurnoutJunction | null>();
const direct = new WeakMap<Network, Map<string, TurnoutJunction | null>>();

export function turnoutJunction(n: Network, sw: Switch) {
  const local = direct.get(n) ?? new Map<string, TurnoutJunction | null>();
  direct.set(n, local);
  if (local.has(sw.id)) return local.get(sw.id)!;
  const limits = branchEnds(n, sw);
  const key = [switchGeometryKey(n, sw), limits.A, limits.C1].join('|');
  if (!cache.has(key))
    cache.set(key, slipSwitchIds(n).has(sw.id) ? null : build(n, sw, limits));
  local.set(sw.id, cache.get(key)!);
  return local.get(sw.id)!;
}
