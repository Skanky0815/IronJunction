import { WIRE_RULES } from './wire-rules';
import type { Point } from '../shared/types';
import { point } from './modular/assembly';
import type { WireRun } from './wire-route-model';
import { wireRouteSpans } from './wire-route-segments';
import type { WireSpan } from './wire-route-segments';

export type WireBundle = WireSpan & { members: WireRun[]; width: number };
type Member = { run: WireRun; span: WireSpan; low: number; high: number };

export function wireBundles(runs: WireRun[], tracks: Point[][]): WireBundle[] {
  const groups = new Map<string, Member[]>();
  for (const run of runs)
    for (const span of wireRouteSpans(run, tracks)) {
      const vertical = Math.abs(span.a.x - span.b.x) < 1e-5;
      const horizontal = Math.abs(span.a.y - span.b.y) < 1e-5;
      const key = vertical
        ? `v:${span.a.x.toFixed(4)}`
        : horizontal
          ? `h:${span.a.y.toFixed(4)}`
          : `own:${run.id}`;
      const values = vertical ? [span.a.y, span.b.y] : [span.a.x, span.b.x];
      const member = {
        run,
        span,
        low: Math.min(...values),
        high: Math.max(...values),
      };
      groups.set(key, [...(groups.get(key) ?? []), member]);
    }
  return [...groups].flatMap(([key, members]) => splitBundle(key, members));
}

function splitBundle(key: string, members: Member[]): WireBundle[] {
  if (key.startsWith('own:'))
    return members.map((m) => ({ ...m.span, members: [m.run], width: 0.38 }));
  const cuts = [...new Set(members.flatMap((m) => [m.low, m.high]))].sort(
    (a, b) => a - b,
  );
  return cuts.slice(1).flatMap((high, i): WireBundle[] => {
    const low = cuts[i],
      middle = (low + high) / 2;
    if (high - low < 0.01) return [];
    const active = members.filter((m) => middle >= m.low && middle <= m.high);
    if (!active.length) return [];
    return [makeBundle(key, active, low, high)];
  });
}

function makeBundle(
  key: string,
  active: Member[],
  low: number,
  high: number,
): WireBundle {
  const runs = [...new Map(active.map((m) => [m.run.id, m.run])).values()];
  const reference = active[0].span.a;
  const at = (d: number) =>
    key[0] === 'v' ? point(reference.x, d) : point(d, reference.y);
  const kind = active.some((m) => m.span.kind === 'duct')
    ? 'duct'
    : active.some((m) => m.span.kind === 'channel')
      ? 'channel'
      : 'open';
  return {
    a: at(low),
    b: at(high),
    yaw: key[0] === 'v' ? Math.PI / 2 : 0,
    length: high - low,
    kind,
    members: runs,
    width: 0.38 + (runs.length - 1) * WIRE_RULES.bundlePitch,
  };
}
