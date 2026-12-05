import type { Point } from '../../../shared/types';
import type { JunctionModel } from './slip-profiles';
import { SLIP_GRID } from './slip-routes';
import { tongueHeel, tonguePoint, tongueToe } from './slip-tongues';
import type { TongueSpec } from './slip-tongues';
import type { RouteId } from './slip-routes';

type Model = JunctionModel;
export type SlipRod = { from: Point; to: Point; drive: boolean };
export const ROD_GAP = SLIP_GRID;

const rodCache = new WeakMap<Model, Map<RouteId, SlipRod[]>>();

export function slipRods(model: Model, route: RouteId): SlipRod[] {
  const byRoute = rodCache.get(model) ?? new Map<RouteId, SlipRod[]>();
  rodCache.set(model, byRoute);
  if (!byRoute.has(route)) byRoute.set(route, buildRods(model, route));
  return byRoute.get(route)!;
}

function buildRods(model: Model, route: RouteId): SlipRod[] {
  return model.switches.flatMap((sw) => {
    const pair = model.tongues.filter((t) => t.switchId === sw.id),
      curved = pair.find((t) => t.route.id === sw.curve.route)!,
      straight = pair.find((t) => t !== curved)!,
      toe = tongueToe(curved),
      stretcher = gapStation(model, curved, toe + 0.45),
      tie = gapStation(model, curved, (toe + tongueHeel(curved, toe)) / 2);
    return [
      rod(model, [curved, straight], stretcher, route, true),
      rod(model, [curved, straight], tie, route, false),
    ];
  });
}

function rod(
  model: Model,
  [curved, straight]: [TongueSpec, TongueSpec],
  u: number,
  route: RouteId,
  drive: boolean,
): SlipRod {
  const a = tonguePoint(curved, model.closed(curved, route), u),
    b = tonguePoint(
      straight,
      model.closed(straight, route),
      matching(curved, straight, u),
    );
  return { from: a, to: b, drive };
}

function matching(curved: TongueSpec, straight: TongueSpec, u: number) {
  const target = curved.stock.frame(tonguePoint(curved, true, u)).s;
  let best = u,
    error = Infinity;
  for (let v = u - 1; v <= u + 1; v += 0.01) {
    const s = curved.stock.frame(tonguePoint(straight, true, v)).s;
    if (Math.abs(s - target) < error) [best, error] = [v, Math.abs(s - target)];
  }
  return best;
}

function gapStation(model: Model, t: TongueSpec, u: number) {
  const { axis, grid } = model,
    along = (v: number) => {
      const p = tonguePoint(t, true, v);
      return p.x * Math.cos(axis) + p.y * Math.sin(axis);
    };
  const k = Math.round((along(u) - grid.start) / grid.spacing - 0.5),
    target = grid.start + (k + 0.5) * grid.spacing;
  return u + (target - along(u)) * t.dir;
}
