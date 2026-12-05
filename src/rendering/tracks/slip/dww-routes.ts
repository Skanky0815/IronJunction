import type { Point } from '../../../shared/types';
import { SLIP, SLIP_ANGLE } from './slip-routes';
import type { RouteId, SlipRoute } from './slip-routes';

export const DWW = { lead: 6, tail: 4 };
export const DWW_ARC = SLIP.radius * SLIP_ANGLE;

export function straightRoute(id: RouteId, from: number, to: number) {
  return {
    id,
    length: to - from,
    start: from,
    point: (d: number) => ({ x: d, y: 0 }),
    heading: () => 0,
    frame: (p: Point) => ({ s: p.x, offset: p.y }),
  } satisfies SlipRoute;
}

function arcPoint(x0: number, turn: 1 | -1, d: number): Point {
  const R = SLIP.radius,
    a = Math.min(Math.max(d, 0), DWW_ARC) / R,
    base = { x: x0 + Math.sin(a) * R, y: turn * (R - Math.cos(a) * R) };
  if (d < 0) return { x: x0 + d, y: 0 };
  const rest = Math.max(0, d - DWW_ARC);
  return {
    x: base.x + Math.cos(SLIP_ANGLE) * rest,
    y: base.y + turn * Math.sin(SLIP_ANGLE) * rest,
  };
}

function arcHeading(turn: 1 | -1, d: number) {
  return turn * (Math.min(Math.max(d, 0), DWW_ARC) / SLIP.radius);
}

function arcFrame(x0: number, turn: 1 | -1, p: Point) {
  const R = SLIP.radius,
    cx = x0,
    cy = turn * R,
    dx = p.x - cx,
    dy = p.y - cy,
    a = Math.atan2(dx, -turn * dy);
  if (a <= SLIP_ANGLE || p.x < x0)
    return p.x < x0
      ? { s: p.x - x0, offset: p.y }
      : { s: a * R, offset: turn * (R - Math.hypot(dx, dy)) };
  const end = arcPoint(x0, turn, DWW_ARC),
    u = { x: Math.cos(SLIP_ANGLE), y: turn * Math.sin(SLIP_ANGLE) },
    ex = p.x - end.x,
    ey = p.y - end.y;
  return {
    s: DWW_ARC + ex * u.x + ey * u.y,
    offset: -ex * u.y + ey * u.x,
  };
}

export function curveRoute(
  id: RouteId,
  x0: number,
  turn: 1 | -1,
  length: number,
): SlipRoute {
  return {
    id,
    length,
    start: 0,
    point: (d) => arcPoint(x0, turn, d),
    heading: (d) => arcHeading(turn, d),
    frame: (p) => arcFrame(x0, turn, p),
  };
}
