import type { Point } from '../../../shared/types';
import {
  HALF_GAUGE,
  SLIP,
  SLIP_ANGLE,
  SLIP_GRID,
  routePoint,
  slipRoutes,
} from './slip-routes';
import type { RouteId, SlipKind, SlipRoute, SlipVariant } from './slip-routes';
import {
  crossing,
  flangeBands,
  gaugeLine,
  headBand,
  routeById,
  subtract,
} from './slip-bands';
import type { Band, Interval, Side } from './slip-bands';
import { slipSwitches, switchTongues, tongueZone } from './slip-tongues';
import type { SlipSwitch, TongueSpec } from './slip-tongues';

export type ProfileKind = 'rail' | 'check' | 'wing';
export type Profile = {
  kind: ProfileKind;
  route: RouteId;
  side: Side;
  outline: Point[];
};
type Zone = ReturnType<typeof tongueZone>;

const STEP = 0.025;
export const CHECK = { width: 0.07, reach: 2.4, flare: 0.05, run: 0.6 };
export const WING = { nose: 1.9, throat: 0.5 };

export const FROG_DISTANCE =
  (HALF_GAUGE * (1 + Math.cos(SLIP_ANGLE))) / Math.sin(SLIP_ANGLE);

export type Guides = { check: Band[]; wing: Band[] };
export type JunctionModel = {
  variant: SlipVariant;
  routes: SlipRoute[];
  switches: SlipSwitch[];
  tongues: TongueSpec[];
  profiles: Profile[];
  axis: number;
  grid: { start: number; spacing: number };
  curved: (switchId: string, route: RouteId) => boolean;
  closed: (t: TongueSpec, route: RouteId) => boolean;
};

export function buildProfiles(
  routes: SlipRoute[],
  tongues: TongueSpec[],
  guides: Guides,
  ends: Partial<Record<RouteId, number>> = {},
): Profile[] {
  const zones = tongues.map(tongueZone),
    cuts = flangeBands(routes);
  return [
    ...routes.flatMap((r) =>
      ([1, -1] as Side[]).flatMap((side) =>
        railProfiles(r, side, zones, cuts, ends[r.id] ?? Infinity),
      ),
    ),
    ...guides.check.flatMap((band) => bandProfiles(band, 'check', cuts)),
    ...guides.wing.flatMap((band) => bandProfiles(band, 'wing', cuts)),
  ];
}

export function slipModel(variant: SlipKind): JunctionModel {
  const routes = slipRoutes(variant),
    curve = routes.find((r) => r.id === 'C1')!.length,
    switches = slipSwitches(variant, curve),
    tongues = switches.flatMap((sw) => switchTongues(sw, routes)),
    guides = { check: checkRails(routes), wing: wingRails(routes) };
  return {
    variant,
    routes,
    switches,
    tongues,
    profiles: buildProfiles(routes, tongues, guides),
    axis: SLIP_ANGLE / 2,
    grid: SLIP_GRID,
    curved: (_, route) => !straight(route),
    closed: tongueClosed,
  };
}

function railProfiles(
  route: SlipRoute,
  side: Side,
  zones: Zone[],
  cuts: Band[],
  end: number,
) {
  return freeRanges(route, side, zones, end).flatMap(([from, to]) =>
    bandProfiles(headBand(route, side, from, to), 'rail', cuts, side),
  );
}

function freeRanges(
  route: SlipRoute,
  side: Side,
  zones: Zone[],
  end: number,
): Interval[] {
  return zones
    .filter((z) => z.route === route.id && z.side === side)
    .reduce<Interval[]>(
      (ranges, z) => subtract(ranges, [z.from, z.to]),
      [[route.start, Math.min(end, route.start + route.length)]],
    );
}

type Strip = { rows: [Point, Point][]; last: Interval; at: number };

function bandProfiles(
  band: Band,
  kind: ProfileKind,
  cuts: Band[],
  side: Side = 1,
): Profile[] {
  const count = Math.max(1, Math.ceil((band.to - band.from) / STEP));
  const strips: Strip[] = [];
  for (let i = 0; i <= count; i++) {
    const s = band.from + ((band.to - band.from) * i) / count;
    for (const range of stationIntervals(band, s, cuts))
      extend(strips, band, s, range, i);
  }
  return strips
    .filter((x) => x.rows.length > 1)
    .map((x) => ({
      kind,
      route: band.route.id,
      side,
      outline: [
        ...x.rows.map((r) => r[0]),
        ...x.rows.map((r) => r[1]).reverse(),
      ],
    }));
}

function extend(
  strips: Strip[],
  band: Band,
  s: number,
  [a, b]: Interval,
  i: number,
) {
  const at = (t: number) =>
      routePoint(band.route, s, band.low(s) + (band.high(s) - band.low(s)) * t),
    row: [Point, Point] = [at(a), at(b)],
    strip = strips.find(
      (x) => x.at === i - 1 && x.last[0] < b && x.last[1] > a,
    );
  if (strip) Object.assign(strip, { last: [a, b], at: i }).rows.push(row);
  else strips.push({ rows: [row], last: [a, b], at: i });
}

function stationIntervals(band: Band, s: number, cuts: Band[]): Interval[] {
  const a = routePoint(band.route, s, band.low(s)),
    b = routePoint(band.route, s, band.high(s));
  return cuts
    .filter((cut) => cut.route !== band.route)
    .reduce<Interval[]>(
      (rest, cut) => {
        const hit = crossing(cut, a, b);
        return hit ? subtract(rest, hit) : rest;
      },
      [[0, 1]],
    )
    .filter(([lo, hi]) => hi - lo > 0.02);
}

export function diamondProfiles(routes: SlipRoute[], angle: number) {
  const d = HALF_GAUGE / Math.tan(angle / 2);
  return buildProfiles(routes, [], {
    check: checkRails(routes, d),
    wing: wingRails(routes, d),
  });
}

function checkRails(routes: SlipRoute[], d = FROG_DISTANCE): Band[] {
  const A = routeById(routes, 'A'),
    B = routeById(routes, 'B'),
    r = CHECK.reach;
  return [
    guideBand(A, 1, -d - r, -d + r),
    guideBand(B, -1, -d - r, -d + r),
    guideBand(A, -1, d - r, d + r),
    guideBand(B, 1, d - r, d + r),
  ];
}

function wingRails(routes: SlipRoute[], d = FROG_DISTANCE): Band[] {
  const A = routeById(routes, 'A'),
    B = routeById(routes, 'B'),
    { nose, throat } = WING;
  return [
    guideBand(A, -1, -d - nose, -d + throat),
    guideBand(B, 1, -d - nose, -d + throat),
    guideBand(A, 1, d - throat, d + nose),
    guideBand(B, -1, d - throat, d + nose),
  ];
}

export function guideBand(
  route: SlipRoute,
  side: Side,
  from: number,
  to: number,
): Band {
  const flare = (s: number) =>
    CHECK.flare *
    Math.max(0, 1 - (s - from) / CHECK.run, 1 - (to - s) / CHECK.run);
  const face = (s: number) => gaugeLine(side) - side * (SLIP.groove + flare(s)),
    back = (s: number) => face(s) - side * CHECK.width;
  return {
    route,
    from,
    to,
    low: (s) => Math.min(face(s), back(s)),
    high: (s) => Math.max(face(s), back(s)),
  };
}

const straight = (id: RouteId) => id === 'A' || id === 'B';
export const tongueClosed = (t: TongueSpec, route: RouteId) =>
  straight(t.route.id) === straight(route);
