import type { Point } from '../../../shared/types';
import { tongueClosed } from './slip-profiles';
import type { slipModel } from './slip-profiles';
import { tongueHeel, tonguePoint, tongueToe } from './slip-tongues';
import type { TongueSpec } from './slip-tongues';
import type { RouteId } from './slip-routes';

type Model = ReturnType<typeof slipModel>;
export type SlipRod = { from: Point; to: Point; drive: boolean };
export const ROD_GAP = { start: -17.55, spacing: 0.65 };
const BISECTOR_COS = Math.cos(Math.atan(1 / 9) / 2);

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
      stretcher = gapStation(curved, toe + 0.45),
      tie = gapStation(curved, (toe + tongueHeel(curved, toe)) / 2);
    return [
      rod(curved, straight, stretcher, route, true),
      rod(curved, straight, tie, route, false),
    ];
  });
}

function rod(
  curved: TongueSpec,
  straight: TongueSpec,
  u: number,
  route: RouteId,
  drive: boolean,
): SlipRod {
  const a = tonguePoint(curved, tongueClosed(curved, route), u),
    b = tonguePoint(
      straight,
      tongueClosed(straight, route),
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

function gapStation(t: TongueSpec, u: number) {
  const along = (v: number) => {
    const p = tonguePoint(t, true, v);
    return p.x * BISECTOR_COS + p.y * Math.sin(Math.atan(1 / 9) / 2);
  };
  const k = Math.round((along(u) - ROD_GAP.start) / ROD_GAP.spacing - 0.5),
    target = ROD_GAP.start + (k + 0.5) * ROD_GAP.spacing;
  return u + (target - along(u)) * t.dir;
}
