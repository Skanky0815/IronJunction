import { point, project, transform } from './modular/assembly';
import { flatWagonSpec } from './flat-wagon-spec';
import {
  FLAT_WAGON_VARIANTS,
  bay310LoadKeys,
  bay310Loads,
} from '../shared/flat-wagon-variants';
import type { Vehicle } from '../shared/types';
import { cargoSpec } from '../simulation/wagon-classes';
import type { FlatWagonVariant, FlatWagonLoad } from './flat-wagon-spec';
export function flatWagonVariant(v: Pick<Vehicle, 'model'>) {
  return (
    (Object.keys(FLAT_WAGON_VARIANTS) as FlatWagonVariant[]).find(
      (key) => FLAT_WAGON_VARIANTS[key].model === v.model,
    ) ?? null
  );
}
export const isFlatWagonVehicle = (v: Pick<Vehicle, 'model' | 'kind'>) =>
  v.kind === 'wagon' && flatWagonVariant(v) !== null;
export function flatWagonLoad(
  v: Pick<Vehicle, 'model' | 'load' | 'cargo'>,
): FlatWagonLoad {
  if (v.load <= 0) return 'empty';
  if (flatWagonVariant(v)?.startsWith('bay310')) {
    const bulk = bay310LoadKeys.find((key) => bay310Loads[key] === v.cargo);
    if (!bulk) return 'empty';
    const spec = cargoSpec(v.model, bay310Loads[bulk]);
    if (!spec) return 'empty';
    const fill = Math.min(1, Math.round((v.load / spec.amount) * 20) / 20);
    return fill > 0 ? { bulk, fill } : 'empty';
  }
  const logs = /rundholz/i.test(v.cargo);
  if (!logs && !/schnittholz|bretter/i.test(v.cargo)) return 'empty';
  const spec = cargoSpec(v.model, logs ? 'Rundholz' : 'Schnittholz');
  const low = !!spec && v.load < spec.amount * 0.75;
  if (logs) return low ? 'logs-low' : 'logs';
  return low ? 'boards-low' : 'boards';
}

export function flatWagonBounds(
  v: Pick<Vehicle, 'model' | 'length'>,
  angle: number,
) {
  const spec = flatWagonSpec(flatWagonVariant(v)!);
  const halfWidth = spec.halfWidth + 0.17;
  const corners = [-v.length / 2, v.length / 2].flatMap((x) =>
    [-halfWidth, halfWidth].flatMap((y) =>
      [
        0,
        spec.threeAxle
          ? 2.866
          : spec.bavarian
            ? 3.302
            : spec.bayCab
              ? 3.247
              : spec.variant === 'sax15'
                ? 3.195
                : 3.15,
      ].map((z) => project(transform(point(x, y, z), point(), angle))),
    ),
  );
  return {
    left: Math.min(...corners.map((p) => p.x)),
    right: Math.max(...corners.map((p) => p.x)),
    top: Math.min(...corners.map((p) => p.y)),
    bottom: Math.max(...corners.map((p) => p.y)),
  };
}
export function containsFlatWagon(
  v: Vehicle,
  pose: { x: number; y: number; angle: number },
  p: { x: number; y: number },
  padding: number,
) {
  const b = flatWagonBounds(v, pose.angle);
  return (
    p.x >= pose.x + b.left - padding &&
    p.x <= pose.x + b.right + padding &&
    p.y >= pose.y + b.top - padding &&
    p.y <= pose.y + b.bottom + padding
  );
}
