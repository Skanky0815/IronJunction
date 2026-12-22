import type { Point } from '../shared/types';
import { point } from './modular/assembly';
import { wireLineIntersection } from './wire-route-segments';
import { sleeperBlocksSegment } from './wire-sleeper-clearance';
import type { SleeperFootprint } from './wire-sleeper-clearance';

export const CROSSING_REACH = 1.9;
const GROUP_GAP = 6;
const MERGE_GAP = 3;
const SHIFT = 1;

export type TrackHit = {
  track: number;
  along: number;
  point: Point;
  angle: number;
  t: number;
};
export type Drop = { a: Point; b: Point };
export type Crossing = {
  anchor: Point;
  normal: Point;
  low: number;
  high: number;
};

function segmentLengths(track: Point[]) {
  return track
    .slice(1)
    .map((p, i) => Math.hypot(p.x - track[i].x, p.y - track[i].y));
}

export function dropHits(drop: Drop, tracks: Point[][]): TrackHit[] {
  const hits: TrackHit[] = [];
  tracks.forEach((track, index) => {
    const lengths = segmentLengths(track);
    let walked = 0;
    for (let i = 1; i < track.length; i++) {
      const hit = wireLineIntersection(drop.a, drop.b, track[i - 1], track[i]);
      if (hit) {
        const u = hit.u;
        hits.push({
          track: index,
          along: walked + lengths[i - 1] * u,
          point: {
            x: drop.a.x + (drop.b.x - drop.a.x) * hit.t,
            y: drop.a.y + (drop.b.y - drop.a.y) * hit.t,
          },
          angle: Math.atan2(
            track[i].y - track[i - 1].y,
            track[i].x - track[i - 1].x,
          ),
          t: hit.t,
        });
      }
      walked += lengths[i - 1];
    }
  });
  return hits.sort((x, y) => x.t - y.t);
}

const parallel = (a: number, b: number) => Math.abs(Math.sin(a - b)) < 0.08;

export function groupHits(drop: Drop, hits: TrackHit[]): TrackHit[][] {
  const length = Math.hypot(drop.b.x - drop.a.x, drop.b.y - drop.a.y);
  const groups: TrackHit[][] = [];
  for (const hit of hits) {
    const last = groups.at(-1)?.at(-1);
    if (
      last &&
      (hit.t - last.t) * length < GROUP_GAP &&
      parallel(hit.angle, last.angle)
    )
      groups.at(-1)!.push(hit);
    else groups.push([hit]);
  }
  return groups;
}

export function trackFrame(track: Point[], along: number) {
  const lengths = segmentLengths(track);
  let rest = Math.max(0, along);
  for (let i = 0; i < lengths.length; i++) {
    if (rest <= lengths[i] || i === lengths.length - 1) {
      const u = Math.min(1, rest / (lengths[i] || 1)),
        a = track[i],
        b = track[i + 1];
      return {
        at: point(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u),
        angle: Math.atan2(b.y - a.y, b.x - a.x),
      };
    }
    rest -= lengths[i];
  }
  return { at: track[0], angle: 0 };
}

export type Member = { drop: number; hits: TrackHit[]; direction: number };

export function clusterMembers(members: Member[]): Member[][] {
  const clusters: Member[][] = [];
  for (const m of members) {
    const first = m.hits[0];
    const home = clusters.find((c) => {
      const h = c[0].hits[0];
      return (
        h.track === first.track && Math.abs(h.along - first.along) < MERGE_GAP
      );
    });
    if (home) home.push(m);
    else clusters.push([m]);
  }
  return clusters;
}

function lineParam(anchor: Point, normal: Point, track: Point[]) {
  const from = point(anchor.x - normal.x * 40, anchor.y - normal.y * 40),
    to = point(anchor.x + normal.x * 40, anchor.y + normal.y * 40);
  for (let i = 1; i < track.length; i++) {
    const hit = wireLineIntersection(from, to, track[i - 1], track[i]);
    if (hit) return hit.t * 80 - 40;
  }
  return null;
}

export function crossingLine(
  cluster: Member[],
  tracks: Point[][],
  sleepers: SleeperFootprint[],
) {
  const base = cluster[0].hits[0],
    along =
      cluster.reduce((sum, m) => sum + m.hits[0].along, 0) / cluster.length,
    frame = trackFrame(tracks[base.track], along),
    direction = cluster[0].direction;
  const normal = point(
    -Math.sin(frame.angle) * direction,
    Math.cos(frame.angle) * direction,
  );
  const param = (h: TrackHit) =>
    lineParam(frame.at, normal, tracks[h.track]) ?? 0;
  const range = (m: Member) => {
    const params = m.hits.map(param);
    return {
      low: Math.min(0, ...params) - CROSSING_REACH,
      high: Math.max(0, ...params) + CROSSING_REACH,
    };
  };
  const own = [...new Set(cluster.flatMap((m) => m.hits.map(param)))];
  const anchor = clearAnchor(frame, normal, own, sleepers);
  return { anchor, normal, range };
}

const TRACK_HALF = 1;

function clearAnchor(
  frame: { at: Point; angle: number },
  normal: Point,
  own: number[],
  sleepers: SleeperFootprint[],
) {
  const u = point(Math.cos(frame.angle), Math.sin(frame.angle)),
    far = Math.max(...own) + 4,
    near = sleepers.filter(
      (s) => Math.hypot(s.point.x - frame.at.x, s.point.y - frame.at.y) < far,
    );
  const at = (shift: number) =>
    point(frame.at.x + u.x * shift, frame.at.y + u.y * shift);
  const on = (p: Point, d: number) =>
    point(p.x + normal.x * d, p.y + normal.y * d);
  const cost = (shift: number) => {
    const p = at(shift);
    return own.reduce(
      (sum, d) =>
        sum +
        near.filter((s) =>
          sleeperBlocksSegment(s, on(p, d - TRACK_HALF), on(p, d + TRACK_HALF)),
        ).length,
      0,
    );
  };
  return at(bestShift(cost));
}

function bestShift(cost: (shift: number) => number) {
  const steps = Array.from({ length: 101 }, (_, i) => -SHIFT + i * 0.02),
    costs = steps.map(cost),
    least = Math.min(...costs);
  let best = 0,
    found = false;
  for (let i = 0; i < steps.length; i++) {
    if (costs[i] !== least) continue;
    let j = i;
    while (j + 1 < steps.length && costs[j + 1] === least) j++;
    const middle = (steps[i] + steps[j]) / 2;
    if (!found || Math.abs(middle) < Math.abs(best)) best = middle;
    found = true;
    i = j;
  }
  return best;
}

type Planned = Crossing & { t: number };
type Segment = { route: number; index: number; drop: Drop };

function sideOf(drop: Drop, hit: TrackHit) {
  const n = point(-Math.sin(hit.angle), Math.cos(hit.angle));
  return (drop.b.x - drop.a.x) * n.x + (drop.b.y - drop.a.y) * n.y >= 0
    ? 1
    : -1;
}

function members(segments: Segment[], tracks: Point[][]) {
  return segments.flatMap((seg, i) =>
    groupHits(seg.drop, dropHits(seg.drop, tracks)).map((hits): Member => ({
      drop: i,
      hits,
      direction: sideOf(seg.drop, hits[0]),
    })),
  );
}

function sharedAnchor(
  lines: Map<number, { at: Point; normal: Point }[]>,
  cluster: Member[],
  anchor: Point,
  normal: Point,
) {
  const ids = [...new Set(cluster.flatMap((m) => m.hits.map((h) => h.track)))];
  const shared = ids
    .flatMap((id) => lines.get(id) ?? [])
    .find(
      (l) =>
        Math.abs(l.normal.x * normal.y - l.normal.y * normal.x) < 1e-5 &&
        Math.abs(
          (l.at.x - anchor.x) * normal.y - (l.at.y - anchor.y) * normal.x,
        ) < MERGE_GAP,
    );
  const shift = shared
    ? (shared.at.x - anchor.x) * normal.y - (shared.at.y - anchor.y) * normal.x
    : 0;
  const at = point(anchor.x + shift * normal.y, anchor.y - shift * normal.x);
  for (const id of ids)
    lines.set(id, [...(lines.get(id) ?? []), { at, normal }]);
  return at;
}

function planned(
  segments: Segment[],
  tracks: Point[][],
  sleepers: SleeperFootprint[],
) {
  const result: Planned[][] = segments.map(() => []);
  const lines = new Map<number, { at: Point; normal: Point }[]>();
  for (const cluster of clusterMembers(members(segments, tracks))) {
    const { anchor, normal, range } = crossingLine(cluster, tracks, sleepers);
    const at = sharedAnchor(lines, cluster, anchor, normal);
    for (const m of cluster)
      result[m.drop].push({ anchor: at, normal, ...range(m), t: m.hits[0].t });
  }
  return result.map((list) => list.sort((a, b) => a.t - b.t));
}

const along = (c: Crossing, d: number) =>
  point(c.anchor.x + c.normal.x * d, c.anchor.y + c.normal.y * d);

function frameOf(drop: Drop) {
  const length = Math.hypot(drop.b.x - drop.a.x, drop.b.y - drop.a.y) || 1,
    d = point((drop.b.x - drop.a.x) / length, (drop.b.y - drop.a.y) / length);
  return {
    length,
    on: (t: number) => point(drop.a.x + d.x * t, drop.a.y + d.y * t),
    proj: (p: Point) => (p.x - drop.a.x) * d.x + (p.y - drop.a.y) * d.y,
    ends: (c: Crossing) =>
      c.normal.x * d.x + c.normal.y * d.y >= 0
        ? [along(c, c.low), along(c, c.high)]
        : [along(c, c.high), along(c, c.low)],
  };
}

function mergeOverlaps(drop: Drop, crossings: Crossing[]) {
  const f = frameOf(drop),
    merged: Crossing[] = [];
  for (const c of crossings) {
    const prev = merged.at(-1);
    if (prev && f.proj(f.ends(c)[0]) < f.proj(f.ends(prev)[1]) + 0.3) {
      const end = f.ends(c)[1],
        reach =
          (end.x - prev.anchor.x) * prev.normal.x +
          (end.y - prev.anchor.y) * prev.normal.y;
      merged[merged.length - 1] = {
        ...prev,
        low: Math.min(prev.low, reach),
        high: Math.max(prev.high, reach),
      };
    } else merged.push(c);
  }
  return merged;
}

function segmentPoints(drop: Drop, planned: Crossing[]): Point[] {
  const f = frameOf(drop);
  return mergeOverlaps(drop, planned).flatMap((c) => f.ends(c));
}

export function planRouteCrossings(
  routes: Point[][],
  tracks: Point[][],
  sleepers: SleeperFootprint[],
  skip: (route: number, index: number, count: number) => boolean,
  clear: (path: Point[]) => boolean = () => true,
): Point[][] {
  const segments = routes.flatMap((points, route) =>
    points
      .slice(1)
      .flatMap((b, index): Segment[] =>
        skip(route, index, points.length - 1)
          ? []
          : [{ route, index, drop: { a: points[index], b } }],
      ),
  );
  const plans = planned(segments, tracks, sleepers);
  return routes.map((points, route) =>
    points.flatMap((p, index) => {
      if (!index) return [p];
      const k = segments.findIndex(
        (s) => s.route === route && s.index === index - 1,
      );
      if (k < 0 || !plans[k].length) return [p];
      const via = segmentPoints(segments[k].drop, plans[k]);
      return clear([points[index - 1], ...via, p]) ? [...via, p] : [p];
    }),
  );
}
