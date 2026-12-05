import type { Point } from '../../../shared/types';
import { point, transform } from '../../modular/assembly';
import type { Vec3 } from '../../modular/assembly';
import { STRETCHER_EXTENSION, STRETCHER_HEIGHT } from '../stretcher-model';
import type { StretcherSide } from '../stretcher-model';
import { slipRods } from './slip-rods';
import type { slipModel } from './slip-profiles';
import type { RouteId } from './slip-routes';
import type { SlipSwitch } from './slip-tongues';

type Model = ReturnType<typeof slipModel>;
export type SlipEquipment = {
  switchId: string;
  stretcher: { a: Vec3; b: Vec3; end: Vec3; driveAnchor: Vec3 };
  drive: { origin: Vec3; yaw: number; connection: Vec3; side: StretcherSide };
  lantern: { point: Vec3; yaw: number; side: 1 | -1; branch: boolean };
};

const lift = (p: Point) => point(p.x, p.y, STRETCHER_HEIGHT);
const curveRoute = (id: RouteId) => id === 'C1' || id === 'C2';

function stretcher(model: Model, route: RouteId, index: number) {
  const rod = slipRods(model, route).filter((r) => r.drive)[index],
    a = lift(rod.from),
    b = lift(rod.to),
    length = Math.hypot(b.x - a.x, b.y - a.y);
  return {
    a,
    b,
    end: b,
    driveAnchor: point(
      b.x + ((b.x - a.x) / length) * STRETCHER_EXTENSION,
      b.y + ((b.y - a.y) / length) * STRETCHER_EXTENSION,
      STRETCHER_HEIGHT,
    ),
  };
}

function travelAngle(model: Model, sw: SlipSwitch) {
  const stock = model.routes.find((r) => r.id === sw.stock.route)!;
  return stock.heading(sw.stock.at) + (sw.stock.dir < 0 ? Math.PI : 0);
}

function driveOf(model: Model, sw: SlipSwitch, i: number, route: RouteId) {
  const angle = travelAngle(model, sw),
    rest = [stretcher(model, 'A', i), stretcher(model, 'C1', i)].map(
      (x) => x.driveAnchor,
    ),
    current = stretcher(model, route, i),
    origin = point(
      (rest[0].x + rest[1].x) / 2,
      (rest[0].y + rest[1].y) / 2,
      STRETCHER_HEIGHT,
    ),
    lateral =
      -Math.sin(angle) * (current.end.x - current.a.x) +
      Math.cos(angle) * (current.end.y - current.a.y),
    side: StretcherSide = lateral > 0 ? 'left' : 'right',
    yaw = angle + (side === 'left' ? Math.PI : 0),
    d = current.driveAnchor,
    connection = transform(
      point(d.x - origin.x, d.y - origin.y),
      point(),
      -yaw,
    );
  return { angle, current, drive: { origin, yaw, connection, side } };
}

const equipmentCache = new WeakMap<Model, Map<RouteId, SlipEquipment[]>>();

export function slipEquipment(model: Model, route: RouteId): SlipEquipment[] {
  const byRoute =
    equipmentCache.get(model) ?? new Map<RouteId, SlipEquipment[]>();
  equipmentCache.set(model, byRoute);
  if (!byRoute.has(route)) byRoute.set(route, buildEquipment(model, route));
  return byRoute.get(route)!;
}

function buildEquipment(model: Model, route: RouteId): SlipEquipment[] {
  return model.switches.map((sw, i) => {
    const { angle, current, drive } = driveOf(model, sw, i, route),
      trackYaw = angle + Math.PI / 2,
      offset = transform(point(0, -0.18), point(), trackYaw);
    return {
      switchId: sw.id,
      stretcher: current,
      drive,
      lantern: {
        point: point(drive.origin.x - offset.x, drive.origin.y - offset.y),
        yaw: trackYaw,
        side: sw.side,
        branch: curveRoute(route),
      },
    };
  });
}
