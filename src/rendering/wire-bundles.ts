import { WIRE_RULES } from './wire-rules';
import type { Point } from '../shared/types';
import { point } from './modular/assembly';
import type { WireRun } from './wire-route-model';
import { wireRouteSpans } from './wire-route-segments';
import type { Covered } from './wire-route-segments';
import type { WireSpan } from './wire-route-segments';

export type WireBundle = WireSpan & {
  members: WireRun[];
  width: number;
  buried?: boolean;
};
type Member = { run: WireRun; span: WireSpan; low: number; high: number };

function lineOf(span: WireSpan) {
  let angle = Math.atan2(span.b.y - span.a.y, span.b.x - span.a.x);
  if (angle < -1e-9) angle += Math.PI;
  if (angle >= Math.PI - 1e-9) angle -= Math.PI;
  const c = Math.cos(angle),
    s = Math.sin(angle),
    offset = -span.a.x * s + span.a.y * c;
  return {
    key: `${angle.toFixed(4)}:${offset.toFixed(3)}`,
    angle,
    offset,
    along: (p: Point) => p.x * c + p.y * s,
  };
}

export function wireBundles(
  runs: WireRun[],
  tracks: Point[][],
  covered?: Covered,
): WireBundle[] {
  const groups = new Map<string, Member[]>();
  for (const run of runs)
    for (const span of wireRouteSpans(run, tracks, covered)) {
      const line = lineOf(span),
        values = [line.along(span.a), line.along(span.b)];
      const member = {
        run,
        span,
        low: Math.min(...values),
        high: Math.max(...values),
      };
      groups.set(line.key, [...(groups.get(line.key) ?? []), member]);
    }
  return [...groups.values()].flatMap(splitBundle);
}

function splitBundle(members: Member[]): WireBundle[] {
  const cuts = [...new Set(members.flatMap((m) => [m.low, m.high]))].sort(
    (a, b) => a - b,
  );
  return cuts.slice(1).flatMap((high, i): WireBundle[] => {
    const low = cuts[i],
      middle = (low + high) / 2;
    if (high - low < 0.01) return [];
    const active = members.filter((m) => middle >= m.low && middle <= m.high);
    if (!active.length) return [];
    return [makeBundle(active, low, high)];
  });
}

function makeBundle(active: Member[], low: number, high: number): WireBundle {
  const runs = [...new Map(active.map((m) => [m.run.id, m.run])).values()];
  const line = lineOf(active[0].span),
    c = Math.cos(line.angle),
    s = Math.sin(line.angle);
  const at = (d: number) =>
    point(d * c - line.offset * s, d * s + line.offset * c);
  const kind = active.some((m) => m.span.kind === 'duct')
    ? 'duct'
    : active.some((m) => m.span.kind === 'channel')
      ? 'channel'
      : 'open';
  return {
    a: at(low),
    b: at(high),
    yaw: line.angle,
    length: high - low,
    kind,
    members: runs,
    width: 0.38 + (runs.length - 1) * WIRE_RULES.bundlePitch,
  };
}
