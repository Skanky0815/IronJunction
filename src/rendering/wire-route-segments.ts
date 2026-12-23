import type { Point } from '../shared/types';
import { point } from './modular/assembly';
import type { WireRun } from './wire-route-model';

export type WireSpan = {
  a: Point;
  b: Point;
  kind: 'open' | 'channel' | 'duct';
  length: number;
  yaw: number;
};
type Interval = { low: number; high: number };

export type Covered = (p: Point) => boolean;

export function coveredIntervals(
  a: Point,
  b: Point,
  covered: Covered,
): Interval[] {
  const length = Math.hypot(b.x - a.x, b.y - a.y),
    count = Math.max(1, Math.ceil(length / 0.5)),
    out: Interval[] = [];
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    if (!covered(point(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t))) continue;
    const low = (i * length) / count,
      high = ((i + 1) * length) / count,
      last = out.at(-1);
    if (last && Math.abs(last.high - low) < 1e-6) last.high = high;
    else out.push({ low, high });
  }
  return out;
}

export function wireRouteSpans(
  run: WireRun,
  tracks: Point[][],
  covered: Covered = () => false,
): WireSpan[] {
  return run.points.slice(1).flatMap((b, i) => {
    if (i === run.baySegment) return [];
    const a = run.points[i];
    if (Math.hypot(b.x - a.x, b.y - a.y) < 0.01) return [];
    const end = i === 0 || i === run.points.length - 2;
    return segmentSpans(a, b, i === run.underpass ? [] : tracks, covered, end);
  });
}

function spanKind(
  middle: number,
  ducts: Interval[],
  sand: Interval[],
  end: boolean,
): WireSpan['kind'] {
  const inside = (list: Interval[]) =>
    list.some((d) => middle >= d.low && middle <= d.high);
  if (inside(ducts)) return 'duct';
  return end || inside(sand) ? 'channel' : 'open';
}

function segmentSpans(
  a: Point,
  b: Point,
  tracks: Point[][],
  covered: Covered,
  end: boolean,
): WireSpan[] {
  const length = Math.hypot(b.x - a.x, b.y - a.y),
    yaw = Math.atan2(b.y - a.y, b.x - a.x),
    ducts = crossingIntervals(a, b, tracks),
    sand = coveredIntervals(a, b, covered);
  const cuts = [
    ...new Set([
      0,
      length,
      ...[...ducts, ...sand].flatMap((d) => [d.low, d.high]),
    ]),
  ].sort((p, q) => p - q);
  const at = (d: number) =>
    point(a.x + Math.cos(yaw) * d, a.y + Math.sin(yaw) * d);
  return cuts
    .slice(1)
    .map((high, j): WireSpan => {
      const low = cuts[j],
        kind = spanKind((low + high) / 2, ducts, sand, end);
      return { a: at(low), b: at(high), kind, length: high - low, yaw };
    })
    .filter((span) => span.length > 0.01);
}

function crossingIntervals(a: Point, b: Point, tracks: Point[][]): Interval[] {
  const length = Math.hypot(b.x - a.x, b.y - a.y),
    ranges: Interval[] = nearbyTrackIntervals(a, b, tracks);
  for (const track of tracks)
    for (let i = 1; i < track.length; i++) {
      const c = track[i - 1],
        d = track[i];
      const hit = wireLineIntersection(a, b, c, d);
      if (!hit) continue;
      const half = Math.min(length, 1.8 / Math.max(0.06, hit.sine));
      ranges.push({
        low: Math.max(0, hit.t * length - half),
        high: Math.min(length, hit.t * length + half),
      });
    }
  const merged: Interval[] = [];
  for (const r of ranges.sort((x, y) => x.low - y.low)) {
    const previous = merged.at(-1);
    if (previous && r.low <= previous.high + 0.1)
      previous.high = Math.max(previous.high, r.high);
    else merged.push({ ...r });
  }
  return merged;
}

export function wireLineIntersection(a: Point, b: Point, c: Point, d: Point) {
  const x = b.x - a.x,
    y = b.y - a.y,
    u = d.x - c.x,
    v = d.y - c.y;
  const determinant = x * v - y * u;
  if (Math.abs(determinant) < 1e-8) return null;
  const t = ((c.x - a.x) * v - (c.y - a.y) * u) / determinant;
  const s = ((c.x - a.x) * y - (c.y - a.y) * x) / determinant;
  if (t < 0 || t > 1 || s < 0 || s > 1) return null;
  return {
    t,
    u: s,
    sine: Math.abs(determinant) / (Math.hypot(x, y) * Math.hypot(u, v)),
  };
}

function nearbyTrackIntervals(
  a: Point,
  b: Point,
  tracks: Point[][],
): Interval[] {
  const length = Math.hypot(b.x - a.x, b.y - a.y);
  const x = (b.x - a.x) / length,
    y = (b.y - a.y) / length;
  return tracks.flatMap((track) =>
    track.flatMap((p): Interval[] => {
      const along = (p.x - a.x) * x + (p.y - a.y) * y;
      const distance = Math.abs((p.x - a.x) * y - (p.y - a.y) * x);
      if (distance > 1.9) return [];
      const half = Math.sqrt(1.9 ** 2 - distance ** 2) + 0.5;
      const low = Math.max(0, along - half),
        high = Math.min(length, along + half);
      return high > low ? [{ low, high }] : [];
    }),
  );
}
