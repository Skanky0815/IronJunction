import {
  G9,
  G71,
  G72,
  G73,
  G82,
  G83,
  wetGoods,
  type GoodsVariant,
} from '../shared/g9-geometry';
import { G80 } from '../shared/g80-geometry';
import type { Point, Vehicle } from '../shared/types';
import type { G81Variant } from './g81-model';
import { g81DisplayOffset } from './g81-model';
import { point, project, transform } from './modular/assembly';
import { g10Direction } from './g10-vehicle-layout';
export const isG81Vehicle = (v: Pick<Vehicle, 'kind' | 'model'>) =>
  v.kind === 'locomotive' &&
  (v.model === G83.model ||
    v.model === G82.model ||
    v.model === G73.model ||
    v.model === G72.model ||
    v.model === G71.model ||
    v.model === G9.model ||
    v.model === G80.model ||
    v.model === 'Preußische G 8.1' ||
    v.model === 'Elsaß-Lothringische G 8.1' ||
    v.model === 'Mecklenburgische G 8.1');
export function g81Ends(variant: G81Variant, short: GoodsVariant) {
  const ends =
    variant === 'engine'
      ? [-3.05, 9.145]
      : variant === 'tender'
        ? [-9.145, -2.63]
        : [-9.145, 9.145];
  const g = short === 'g83' ? G83 : G82;
  if (short === 'g82' || short === 'g83')
    return [
      ends[0] + g.endShift - (variant === 'engine' ? 0.68 : 0),
      ends[1] + (variant === 'tender' ? 1 : -1) * g.endShift,
    ];
  if (short) {
    ends[0] += variant === 'engine' ? G80.shift + G80.cabOffset : -G80.shift;
    ends[1] += G80.shift + (variant === 'tender' ? G80.jointOffset : 0);
  }
  const wet = wetGoods(short);
  if (wet) {
    ends[0] += wet.shift;
    ends[1] += variant === 'tender' ? wet.shift : -wet.shift;
  }
  return ends;
}
function g81Height(short: GoodsVariant) {
  if (short === 'g82' || short === 'g83') return 4.435;
  if (short === 'g9') return 4.29;
  return short ? 4.21 : 4.055;
}
export function g81VehicleBounds(
  angle: number,
  variant: G81Variant = 'model',
  short: GoodsVariant = false,
) {
  const ends = g81Ends(variant, short);
  const corners = ends.flatMap((x) =>
    [-1.55, 1.55].flatMap((y) =>
      [0, g81Height(short)].map((z) =>
        project(
          transform(
            point(x + g81DisplayOffset(variant, short), y, z),
            point(),
            angle,
          ),
        ),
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
export function containsG81Part(
  part: 'engine' | 'tender',
  pose: Point & { angle: number },
  p: Point,
  padding: number,
  short: GoodsVariant = false,
) {
  const b = g81VehicleBounds(g10Direction(pose.angle), part, short);
  return (
    p.x >= pose.x + b.left - padding &&
    p.x <= pose.x + b.right + padding &&
    p.y >= pose.y + b.top - padding &&
    p.y <= pose.y + b.bottom + padding
  );
}
