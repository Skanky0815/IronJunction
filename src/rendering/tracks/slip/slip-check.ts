import type { Point } from '../../../shared/types';
import { SLIP, routePoint } from './slip-routes';
import type { RouteId } from './slip-routes';
import { gaugeLine } from './slip-bands';
import type { Side } from './slip-bands';
import { tongueClosed } from './slip-profiles';
import type { slipModel } from './slip-profiles';
import { tongueOutline } from './slip-tongues';

type Model = ReturnType<typeof slipModel>;
type Shape = {
  id: string;
  outline: Point[];
  box: [number, number, number, number];
};
export type RouteReport = {
  route: RouteId;
  conflicts: { s: number; side: Side; shape: string }[];
  longestGap: number;
};

const boxOf = (o: Point[]): Shape['box'] => [
  Math.min(...o.map((p) => p.x)),
  Math.min(...o.map((p) => p.y)),
  Math.max(...o.map((p) => p.x)),
  Math.max(...o.map((p) => p.y)),
];

export function slipMaterial(model: Model, route: RouteId): Shape[] {
  return [
    ...model.profiles.map((p, i) => ({
      id: `${p.kind}:${p.route}${p.side}:${i}`,
      outline: p.outline,
    })),
    ...model.tongues.map((t) => ({
      id: `tongue:${t.switchId}:${t.route.id}`,
      outline: tongueOutline(t, tongueClosed(t, route)),
    })),
  ].map((s) => ({ ...s, box: boxOf(s.outline) }));
}

export function inside(shape: Shape, p: Point) {
  const [x0, y0, x1, y1] = shape.box;
  if (p.x < x0 || p.x > x1 || p.y < y0 || p.y > y1) return false;
  let hit = false;
  const o = shape.outline;
  for (let i = 0, j = o.length - 1; i < o.length; j = i++)
    if (
      o[i].y > p.y !== o[j].y > p.y &&
      p.x < ((o[j].x - o[i].x) * (p.y - o[i].y)) / (o[j].y - o[i].y) + o[i].x
    )
      hit = !hit;
  return hit;
}

export function checkRoute(model: Model, id: RouteId): RouteReport {
  const route = model.routes.find((r) => r.id === id)!,
    shapes = slipMaterial(model, id),
    report: RouteReport = { route: id, conflicts: [], longestGap: 0 };
  for (const side of [1, -1] as Side[]) {
    let gap = 0;
    for (let s = route.start; s <= route.start + route.length; s += 0.05) {
      const at = (t: number) =>
        routePoint(route, s, gaugeLine(side) + side * t);
      for (const t of [0.004, 0.015, 0.025, 0.035, SLIP.groove - 0.004]) {
        const shape = shapes.find((x) => inside(x, at(-t)));
        if (shape) report.conflicts.push({ s, side, shape: shape.id });
      }
      const supported = [0.004, 0.03, 0.06, 0.09, SLIP.tread].some((t) =>
        shapes.some((x) => inside(x, at(t))),
      );
      gap = supported ? 0 : gap + 0.05;
      report.longestGap = Math.max(report.longestGap, gap);
    }
  }
  return report;
}

export function unguardedRuns(model: Model, id: RouteId) {
  const route = model.routes.find((r) => r.id === id)!,
    shapes = slipMaterial(model, id),
    guides = shapes.filter((x) => /^(check|wing)/.test(x.id)),
    runs: { side: Side; from: number; to: number }[] = [];
  for (const side of [1, -1] as Side[]) {
    let from: number | null = null;
    for (
      let s = route.start;
      s <= route.start + route.length + 1e-9;
      s += 0.05
    ) {
      const at = (offset: number) => routePoint(route, s, offset);
      const face = [0.004, 0.015].some((t) =>
        shapes.some((x) => inside(x, at(gaugeLine(side) + side * t))),
      );
      const guard = [0.05, 0.07, 0.09].some((t) =>
        guides.some((x) => inside(x, at(gaugeLine(-side as Side) + side * t))),
      );
      if (!face && !guard) from ??= s;
      else if (from !== null) {
        runs.push({ side, from, to: s });
        from = null;
      }
    }
  }
  return runs.filter((r) => r.to - r.from > 0.06);
}
