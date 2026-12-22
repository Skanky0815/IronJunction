import { SLEEPER } from './tracks/sleeper-model';
import { WIRE_OFFSET } from './wire-track-scan';
import { segmentDistance } from './terrain/terrain-weights';
import type { Network, Point } from '../shared/types';
import { lineExclusions } from './line-clearance';

import { wireLineIntersection } from './wire-route-segments';
import { point } from './modular/assembly';

type Rail = { a: Point; b: Point; blocked: boolean };
type Link = { p: Point; cost: number };
type Step = { p: Point; cost: number; prev?: Step };
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const cell = (d: number) => Math.floor(d / 10);

function grid<T>() {
  const bins = new Map<string, T[]>();
  function visit(a: Point, b: Point, r: number, fn: (key: string) => void) {
    for (
      let x = cell(Math.min(a.x, b.x) - r);
      x <= cell(Math.max(a.x, b.x) + r);
      x++
    )
      for (
        let y = cell(Math.min(a.y, b.y) - r);
        y <= cell(Math.max(a.y, b.y) + r);
        y++
      )
        fn(x + ',' + y);
  }
  return {
    add(item: T, a: Point, b = a) {
      visit(a, b, 0, (key) => {
        let bin = bins.get(key);
        if (!bin) bins.set(key, (bin = []));
        bin.push(item);
      });
    },
    near(a: Point, b: Point, r: number) {
      const result = new Set<T>();
      visit(a, b, r, (key) => bins.get(key)?.forEach((t) => result.add(t)));
      return result;
    },
  };
}

function trackIndex(n: Network, tracks: Point[][]) {
  const ranges = lineExclusions(n),
    rails = grid<Rail>(),
    sites = grid<Point>();
  Object.values(n.edges).forEach(({ id, geometry }, k) => {
    const zones = ranges[id];
    const t = tracks[k],
      step = geometry.length / (t.length - 1);
    for (let i = 1; i < t.length; i++) {
      const a = t[i - 1],
        b = t[i];
      const blocked = zones.some(
        (z) => z.low - 0.8 <= i * step && z.high + 0.8 >= (i - 1) * step,
      );
      rails.add({ a, b, blocked }, a, b);
      if (i % 2 === 0 && i < t.length - 1) continue;
      for (const site of flankSites(a, b)) sites.add(site, site);
    }
  });
  return { rails, sites, nearest: (p: Point) => nearestTrack(tracks, p) };
}
function flankSites(a: Point, b: Point) {
  const angle = Math.atan2(b.y - a.y, b.x - a.x);
  return [-1, 1].map((side) =>
    point(
      a.x - side * WIRE_OFFSET * Math.sin(angle),
      a.y + side * WIRE_OFFSET * Math.cos(angle),
    ),
  );
}

type Index = ReturnType<typeof trackIndex>;
const CLEARANCE = SLEEPER.length / 2 + 0.2;
function foulsTrack(a: Point, b: Point, r: Rail) {
  const x = b.x - a.x,
    y = b.y - a.y,
    u = r.b.x - r.a.x,
    v = r.b.y - r.a.y;
  const length = Math.hypot(x, y);
  if (
    length < 0.01 ||
    Math.abs(x * v - y * u) > 0.5 * length * Math.hypot(u, v)
  )
    return false;
  return (
    segmentDistance(a, r.a, r.b) < CLEARANCE ||
    segmentDistance(b, r.a, r.b) < CLEARANCE ||
    segmentDistance(r.a, a, b) < CLEARANCE ||
    segmentDistance(r.b, a, b) < CLEARANCE
  );
}

function passage(a: Point, b: Point, r: Rail) {
  if (foulsTrack(a, b, r)) return 'blocked';
  const hit = wireLineIntersection(a, b, r.a, r.b);
  if (!hit) return 'clear';
  return r.blocked || hit.sine < 0.99 ? 'blocked' : 'crossing';
}

function safe(index: Index, a: Point, b: Point) {
  for (const r of index.rails.near(a, b, CLEARANCE)) {
    if (passage(a, b, r) === 'blocked') return false;
  }
  return true;
}

function nearestTrack(tracks: Point[][], p: Point) {
  let min = Infinity;
  for (const track of tracks)
    for (const q of track) min = Math.min(min, distance(p, q));
  return Number.isFinite(min) ? min : 0;
}

function costOf(index: Index, a: Point, b: Point, terminal: boolean) {
  const length = distance(a, b);
  let cross = false,
    space = Infinity;
  for (const r of index.rails.near(a, b, 2)) {
    const state = passage(a, b, r);
    if (state === 'blocked') return Infinity;
    if (state === 'crossing') cross = true;
    if (!terminal)
      space = Math.min(
        space,
        segmentDistance(a, r.a, r.b),
        segmentDistance(b, r.a, r.b),
      );
  }
  return (
    length +
    (terminal ? length * 0.25 : 0) +
    0.1 +
    (cross ? 16 : 0) +
    Math.max(0, 1.9 - space) * length * 6
  );
}

function links(index: Index, p: Point, terminal: boolean, span = 6) {
  const radius = terminal ? Math.max(14, index.nearest(p) + 6) : span;
  const out: Link[] = [];
  for (const q of index.sites.near(p, p, radius)) {
    if (p === q || distance(p, q) > radius) continue;
    const cost = costOf(index, p, q, terminal);
    if (!Number.isFinite(cost)) continue;
    if (!terminal && span > 6 && distance(p, q) > 6 && !alongside(index, p, q))
      continue;
    out.push({ p: q, cost });
  }
  return out;
}

function unwind(step: Step) {
  const path = [step.p];
  while (step.prev) {
    step = step.prev;
    path.push(step.p);
  }
  return path.reverse();
}

function search(start: Point, end: Point, next: (p: Point) => Link[]) {
  const open = new Set([start]),
    best = new Map<Point, Step>([[start, { p: start, cost: 0 }]]);
  while (open.size) {
    let score = Infinity,
      current = best.get(start)!;
    for (const p of open) {
      const step = best.get(p)!,
        value = step.cost + distance(p, end);
      if (value < score) {
        score = value;
        current = step;
      }
    }
    if (current.p === end) return unwind(current);
    open.delete(current.p);
    for (const link of next(current.p)) {
      const cost = current.cost + link.cost;
      if (cost >= (best.get(link.p)?.cost ?? Infinity)) continue;
      best.set(link.p, { cost, p: link.p, prev: current });
      open.add(link.p);
    }
  }
  return null;
}

type Trunk = Map<Point, Set<Point>>;
function bypass(
  trunk: Trunk,
  index: Index,
  cache: Map<Point, Link[]>,
  start: Point,
  end: Point,
  span = 6,
) {
  const exits = new Map(links(index, end, true).map((l) => [l.p, l.cost]));
  return search(start, end, (p) => {
    if (p === start) return links(index, start, true);
    let neighbours = cache.get(p);
    if (!neighbours) cache.set(p, (neighbours = links(index, p, false, span)));
    const common = trunk.get(p);
    if (common)
      neighbours = neighbours.map((l) =>
        common.has(l.p) ? { p: l.p, cost: distance(p, l.p) + 0.01 } : l,
      );
    const cost = exits.get(p);
    return cost === undefined ? neighbours : [...neighbours, { p: end, cost }];
  });
}

function alongside(index: Index, a: Point, b: Point) {
  const length = distance(a, b);
  if (length < 3 || Math.abs(b.x - a.x) < Math.abs(b.y - a.y)) return true;
  const count = 2 * Math.floor(length / 10) + 1;
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const p = point(a.x + t * (b.x - a.x), a.y + t * (b.y - a.y));
    const limit = WIRE_OFFSET + 0.75;
    let close = false;
    for (const r of index.rails.near(p, p, limit)) {
      if (segmentDistance(p, r.a, r.b) <= limit) {
        close = true;
        break;
      }
    }
    if (!close) return false;
  }
  return true;
}

export function turnoutPaths(n: Network, tracks: Point[][]) {
  const index = trackIndex(n, tracks),
    cache = new Map<Point, Link[]>(),
    wide = new Map<Point, Link[]>();
  const trunk: Trunk = new Map();
  const clear = (path: Point[]) =>
    path.every((p, i) => !i || safe(index, path[i - 1], p));
  function route(path: Point[]) {
    const valid = clear(path);
    if (valid && path.every((p, i) => !i || alongside(index, path[i - 1], p)))
      return path;
    const end = path.at(-1)!;
    const target = safe(index, path.at(-2)!, end) ? path.at(-2)! : end;
    const detour =
      bypass(trunk, index, cache, path[0], target) ??
      bypass(trunk, index, wide, path[0], target, 18);
    if (!detour) return valid ? path : null;
    for (let i = 1; i < detour.length; i++) {
      const p = detour[i - 1];
      if (!trunk.has(p)) trunk.set(p, new Set());
      trunk.get(p)!.add(detour[i]);
    }
    return target === end ? detour : [...detour, end];
  }
  return { route, clear, beginBox: () => trunk.clear() };
}
