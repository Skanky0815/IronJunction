import type { Point } from '../../../shared/types';
import { HALF_GAUGE, SLIP, inRange, routePoint } from './slip-routes';
import type { RouteId, SlipRoute } from './slip-routes';

export type Side = 1 | -1;
export type Band = {
  route: SlipRoute;
  from: number;
  to: number;
  low: (s: number) => number;
  high: (s: number) => number;
};
export type Interval = [number, number];

export const gaugeLine = (side: Side) => side * HALF_GAUGE;

export function headBand(
  route: SlipRoute,
  side: Side,
  from = route.start,
  to = route.start + route.length,
): Band {
  const g = gaugeLine(side),
    w = side * SLIP.head;
  return {
    route,
    from,
    to,
    low: () => Math.min(g, g + w),
    high: () => Math.max(g, g + w),
  };
}

export function flangeBand(route: SlipRoute, side: Side): Band {
  const g = gaugeLine(side),
    w = -side * SLIP.groove;
  return {
    route,
    from: route.start,
    to: route.start + route.length,
    low: () => Math.min(g, g + w),
    high: () => Math.max(g, g + w),
  };
}

export function contains(band: Band, p: Point) {
  const f = band.route.frame(p);
  return (
    f.s >= band.from &&
    f.s <= band.to &&
    f.offset >= band.low(f.s) &&
    f.offset <= band.high(f.s)
  );
}

export function crossing(band: Band, a: Point, b: Point): Interval | null {
  const fa = band.route.frame(a),
    fb = band.route.frame(b),
    mid = (fa.s + fb.s) / 2;
  if (
    !inRange(band.route, mid, 0.05) ||
    mid < band.from - 0.05 ||
    mid > band.to + 0.05
  )
    return null;
  const low = band.low(mid),
    high = band.high(mid),
    span = fb.offset - fa.offset;
  if (Math.abs(span) < 1e-9)
    return fa.offset >= low && fa.offset <= high ? [0, 1] : null;
  const t0 = (low - fa.offset) / span,
    t1 = (high - fa.offset) / span,
    lo = Math.max(0, Math.min(t0, t1)),
    hi = Math.min(1, Math.max(t0, t1));
  return lo < hi ? [lo, hi] : null;
}

export function subtract(base: Interval[], cut: Interval): Interval[] {
  return base.flatMap(([a, b]): Interval[] => {
    if (cut[1] <= a || cut[0] >= b) return [[a, b]];
    return [
      ...(cut[0] > a ? [[a, cut[0]] as Interval] : []),
      ...(cut[1] < b ? [[cut[1], b] as Interval] : []),
    ];
  });
}

export function normalAt(band: Band, s: number, offset: number) {
  return routePoint(band.route, s, offset);
}

export const flangeBands = (routes: SlipRoute[]) =>
  routes.flatMap((r) => [flangeBand(r, 1), flangeBand(r, -1)]);

export const routeById = (routes: SlipRoute[], id: RouteId) =>
  routes.find((r) => r.id === id)!;
