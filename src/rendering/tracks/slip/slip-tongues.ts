import type { Point } from '../../../shared/types';
import { SLIP, SLIP_TOE, routePoint } from './slip-routes';
import type { RouteId, SlipRoute, SlipVariant } from './slip-routes';
import { gaugeLine, routeById } from './slip-bands';
import type { Side } from './slip-bands';

export const TONGUE_TIP = 0.006;
type Anchor = { route: RouteId; at: number; dir: 1 | -1 };
export type SlipSwitch = {
  id: string;
  stock: Anchor;
  curve: Anchor;
  side: Side;
};
export type TongueSpec = {
  switchId: string;
  route: SlipRoute;
  side: Side;
  stock: SlipRoute;
  tangent: number;
  dir: 1 | -1;
};

const anchor = (route: RouteId, at: number, dir: 1 | -1): Anchor => ({
  route,
  at,
  dir,
});
const slip = (
  id: string,
  stock: Anchor,
  curve: Anchor,
  side: Side,
): SlipSwitch => ({ id, stock, curve, side });

export function slipSwitches(
  variant: SlipVariant,
  curveLength: number,
): SlipSwitch[] {
  const T = SLIP_TOE,
    L = curveLength;
  const ekw = [
    slip('S1', anchor('A', -T, 1), anchor('C1', 0, 1), 1),
    slip('S2', anchor('B', T, -1), anchor('C1', L, -1), 1),
  ];
  if (variant === 'ekw') return ekw;
  return [
    ...ekw,
    slip('S3', anchor('B', -T, 1), anchor('C2', 0, 1), -1),
    slip('S4', anchor('A', T, -1), anchor('C2', L, -1), -1),
  ];
}

export function switchTongues(
  sw: SlipSwitch,
  routes: SlipRoute[],
): TongueSpec[] {
  const stock = routeById(routes, sw.stock.route),
    curve = routeById(routes, sw.curve.route);
  return [
    {
      switchId: sw.id,
      route: curve,
      side: -sw.side as Side,
      stock,
      tangent: sw.curve.at,
      dir: sw.curve.dir,
    },
    {
      switchId: sw.id,
      route: stock,
      side: sw.side,
      stock: curve,
      tangent: sw.stock.at,
      dir: sw.stock.dir,
    },
  ];
}

export function divergence(t: TongueSpec, u: number) {
  const s = t.tangent + t.dir * u,
    p = routePoint(t.route, s, gaugeLine(t.side)),
    f = t.stock.frame(p);
  return { s, stockS: f.s, delta: Math.abs(f.offset - gaugeLine(t.side)) };
}

const toes = new WeakMap<TongueSpec, number>();
const heels = new WeakMap<TongueSpec, number>();

export function tongueToe(t: TongueSpec) {
  const known = toes.get(t);
  if (known !== undefined) return known;
  const toe = searchToe(t);
  toes.set(t, toe);
  return toe;
}

function searchToe(t: TongueSpec) {
  let u = 0;
  while (divergence(t, u).delta < TONGUE_TIP && u < 10) u += 0.01;
  return u;
}

export function tongueHeel(t: TongueSpec, toe = tongueToe(t)) {
  const known = heels.get(t);
  if (known !== undefined && toe === tongueToe(t)) return known;
  const heel = searchHeel(t, toe);
  if (toe === tongueToe(t)) heels.set(t, heel);
  return heel;
}

function searchHeel(t: TongueSpec, toe: number) {
  const { head, groove, opening } = SLIP;
  for (let heel = toe + 1; heel < 20; heel += 0.05) {
    if (divergence(t, heel).delta < head + groove) continue;
    let ok = true;
    for (let u = toe; u <= heel && ok; u += 0.05) {
      const open = opening * (1 - (u - toe) / (heel - toe));
      ok = open + Math.max(0, divergence(t, u).delta - head) >= groove - 1e-9;
    }
    if (ok) return heel;
  }
  return 20;
}

export function tongueOutline(t: TongueSpec, closed: boolean): Point[] {
  const toe = tongueToe(t),
    heel = tongueHeel(t, toe),
    count = Math.ceil((heel - toe) / 0.05),
    inward = -t.side,
    g = gaugeLine(t.side);
  const rows = Array.from({ length: count + 1 }, (_, i) => {
    const u = toe + ((heel - toe) * i) / count,
      d = divergence(t, u),
      open = closed ? 0 : SLIP.opening * (1 - i / count),
      back = Math.max(0, d.delta - SLIP.head) + open,
      face = d.delta + open;
    return [
      routePoint(t.stock, d.stockS, g + inward * back),
      routePoint(t.stock, d.stockS, g + inward * face),
    ];
  });
  return [...rows.map((r) => r[0]), ...rows.map((r) => r[1]).reverse()];
}

export function tongueZone(t: TongueSpec) {
  const heel = tongueHeel(t),
    a = t.tangent,
    b = t.tangent + t.dir * heel;
  return {
    route: t.route.id,
    side: t.side,
    from: Math.min(a, b),
    to: Math.max(a, b),
  };
}

export function tonguePoint(t: TongueSpec, closed: boolean, u: number) {
  const toe = tongueToe(t),
    heel = tongueHeel(t, toe),
    d = divergence(t, u),
    open = closed
      ? 0
      : SLIP.opening * Math.max(0, 1 - (u - toe) / (heel - toe)),
    middle = Math.max(0, d.delta - SLIP.head) / 2 + d.delta / 2 + open;
  return routePoint(t.stock, d.stockS, gaugeLine(t.side) - t.side * middle);
}
