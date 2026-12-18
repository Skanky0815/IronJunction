import type { Point } from '../../../shared/types';
import { TRACK_GAUGE } from '../../../simulation/trackwork';

export const SLIP = {
  ratio: 9,
  radius: 190,
  head: 0.067,
  groove: 0.045,
  tread: 0.125,
  opening: 0.125,
  reach: 18,
};
export const HALF_GAUGE = TRACK_GAUGE / 2;
export const SLIP_ANGLE = Math.atan(1 / SLIP.ratio);
export const SLIP_TOE = SLIP.radius * Math.tan(SLIP_ANGLE / 2);

export type RouteId = 'A' | 'B' | 'C1' | 'C2';
export type SlipKind = 'ekw' | 'dkw';
export type SlipVariant = SlipKind | 'dww';
export const SLIP_GRID = { start: -17.55, spacing: 0.65 };
export type Frame = { s: number; offset: number };
export type SlipRoute = {
  id: RouteId;
  length: number;
  start: number;
  point: (s: number) => Point;
  heading: (s: number) => number;
  frame: (p: Point) => Frame;
};

export function lineRoute(
  id: RouteId,
  angle: number,
  reach = SLIP.reach,
  y = 0,
): SlipRoute {
  const c = Math.cos(angle),
    s = Math.sin(angle);
  return {
    id,
    length: reach * 2,
    start: -reach,
    point: (d) => ({ x: d * c, y: y + d * s }),
    heading: () => angle,
    frame: (p) => ({
      s: p.x * c + (p.y - y) * s,
      offset: -p.x * s + (p.y - y) * c,
    }),
  };
}

function arcRoute(id: RouteId, turn: 1 | -1): SlipRoute {
  const R = SLIP.radius,
    start = turn > 0 ? 0 : SLIP_ANGLE,
    toe = lineRoute('A', start).point(-SLIP_TOE),
    centre = {
      x: toe.x - Math.sin(start) * R * turn,
      y: toe.y + Math.cos(start) * R * turn,
    };
  const angleAt = (d: number) => start + (turn * d) / R;
  return {
    id,
    length: R * SLIP_ANGLE,
    start: 0,
    point: (d) => ({
      x: centre.x + Math.sin(angleAt(d)) * R * turn,
      y: centre.y - Math.cos(angleAt(d)) * R * turn,
    }),
    heading: angleAt,
    frame: (p) => arcFrame(p, centre, start, turn),
  };
}

function arcFrame(p: Point, centre: Point, start: number, turn: 1 | -1) {
  const dx = p.x - centre.x,
    dy = p.y - centre.y,
    radial = Math.atan2(dy, dx) - (start - (turn * Math.PI) / 2),
    wrapped = Math.atan2(Math.sin(radial), Math.cos(radial));
  return {
    s: turn * wrapped * SLIP.radius,
    offset: turn * (SLIP.radius - Math.hypot(dx, dy)),
  };
}

export function slipRoutes(variant: SlipKind): SlipRoute[] {
  return [
    lineRoute('A', 0),
    lineRoute('B', SLIP_ANGLE),
    arcRoute('C1', 1),
    ...(variant === 'dkw' ? [arcRoute('C2', -1)] : []),
  ];
}

export const inRange = (r: SlipRoute, s: number, margin = 0) =>
  s >= r.start - margin && s <= r.start + r.length + margin;

export const routePoint = (r: SlipRoute, s: number, offset: number) => {
  const p = r.point(s),
    a = r.heading(s);
  return { x: p.x - Math.sin(a) * offset, y: p.y + Math.cos(a) * offset };
};
