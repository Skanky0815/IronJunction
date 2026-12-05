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
    frame: (p) => polylineFrame(pts, step, p),
  };
}

const lerp = (a: Point, b: Point, t: number) => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
});

function polylineFrame(pts: Point[], step: number, p: Point) {
  const a = pts[0],
    b = pts[1],
    dir = Math.atan2(b.y - a.y, b.x - a.x),
    guess = (p.x - a.x) * Math.cos(dir) + (p.y - a.y) * Math.sin(dir),
    centre = Math.round(guess / step),
    span = 16;
  let best = { s: guess, offset: 0, d: Infinity };
  const from = Math.max(0, Math.min(pts.length - 2, centre - span)),
    to = Math.max(0, Math.min(pts.length - 2, centre + span));
  for (let i = from; i <= to; i++) {
    const q = pts[i],
      r = pts[i + 1],
      dx = r.x - q.x,
      dy = r.y - q.y,
      l = Math.hypot(dx, dy) || 1,
      u = ((p.x - q.x) * dx + (p.y - q.y) * dy) / l,
      offset = (-(p.x - q.x) * dy + (p.y - q.y) * dx) / l,
      clamped = Math.max(0, Math.min(l, u)),
      d = Math.hypot(clamped - u, offset);
    if (d < best.d)
      best = {
        s: i * step + u,
        offset,
        d: i === 0 || i === pts.length - 2 ? Math.abs(offset) : d,
      };
  }
  return { s: best.s, offset: best.offset };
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

function build(n: Network, sw: Switch): TurnoutJunction | null {
  const p = probe(n, sw);
  if (!p) return null;
  const rs = routes(n, sw, p.ends),
    frog = frogOf(rs, p.side)!,
    spec: SlipSwitch = {
      id: sw.id,
      stock: { route: 'A', at: 0, dir: 1 },
      curve: { route: 'C1', at: 0, dir: 1 },
      side: p.side,
    },
    tongues = switchTongues(spec, rs);
  return {
    variant: 'ekw',
    switchId: sw.id,
    routes: rs,
    switches: [spec],
    tongues,
    profiles: buildProfiles(rs, tongues, frogGuides([frog])),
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
  const key = switchGeometryKey(n, sw);
  if (!cache.has(key))
    cache.set(key, slipSwitchIds(n).has(sw.id) ? null : build(n, sw));
  local.set(sw.id, cache.get(key)!);
  return local.get(sw.id)!;
}
