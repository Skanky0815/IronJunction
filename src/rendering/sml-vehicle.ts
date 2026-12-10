import type { Point, Vehicle } from '../shared/types';
import { point, project, transform } from './modular/assembly';
import type { SmlLoad } from './sml-spec';

export const isSmlVehicle = (v: Pick<Vehicle, 'model' | 'kind'>) =>
  v.kind === 'wagon' && v.model === 'Sml (Ru) · Rungenwagen';

export function smlLoad(v: Pick<Vehicle, 'load' | 'cargo'>): SmlLoad {
  if (/geschütz/i.test(v.cargo))
    return /verdeckt|plane/i.test(v.cargo) ? 'gun-covered' : 'gun';
  if (v.load <= 0) return 'empty';
  if (/rundholz/i.test(v.cargo)) return 'logs';
  return /schnittholz|bretter/i.test(v.cargo) ? 'boards' : 'empty';
}

export function smlBounds(length: number, cab: boolean, angle: number) {
  const corners = [-length / 2, length / 2].flatMap((x) =>
    [-1.4, 1.4].flatMap((y) =>
      [0, cab ? 3.27 : 2.8].map((z) =>
        project(transform(point(x, y, z), point(), angle)),
      ),
    ),
  );
  return {
    left: Math.min(...corners.map((p) => p.x)),
    right: Math.max(...corners.map((p) => p.x)),
    top: Math.min(...corners.map((p) => p.y)),
    bottom: Math.max(...corners.map((p) => p.y)),
  };
}

export function containsSml(
  v: Vehicle,
  pose: Point & { angle: number },
  p: Point,
  padding: number,
) {
  const b = smlBounds(v.length, v.brakeCab, pose.angle);
  return (
    p.x >= pose.x + b.left - padding &&
    p.x <= pose.x + b.right + padding &&
    p.y >= pose.y + b.top - padding &&
    p.y <= pose.y + b.bottom + padding
  );
}
