import { wagonClass } from '../simulation/wagon-classes';
import { saxA1Style } from '../shared/saxon-a1';
import { bulkLoadOf, bulkSuffix } from './cargo-bed';
import { wagonDepthY, WAGON_ART_DEPTH } from './wagon-depth-layout';
import type { Point, Vehicle } from '../shared/types';
import { point, project, transform } from './modular/assembly';
import type { OmkVariant } from './omk-geometry';
import { g10Direction } from './g10-vehicle-layout';

export const isOmkVehicle = (v: Pick<Vehicle, 'model' | 'kind'>) =>
  v.kind === 'wagon' &&
  (v.model === 'Om · Offener Verbandswagen' || !!saxA1Style(v.model));
export const omkFill = (
  v: Pick<Vehicle, 'load' | 'capacity'> &
    Partial<Pick<Vehicle, 'cargo' | 'model'>>,
) =>
  Math.round(
    Math.max(0, Math.min(1, v.load / Math.max(1, visualCapacity(v)))) * 20,
  ) / 20;
export function omkVehicleVariant(
  v: Pick<Vehicle, 'brakeCab' | 'load' | 'cargo'>,
): OmkVariant {
  const base = v.brakeCab ? 'cab' : 'platform';
  if (v.load <= 0) return base;
  if (v.cargo === 'Ziegel') return `${base}Bricks`;
  if (v.cargo === 'Dachpfannen') return `${base}Tiles`;
  if (/holz/i.test(v.cargo)) return `${base}Timber`;
  return `${base}${bulkSuffix(bulkLoadOf(v.cargo) ?? 'gravel')}`;
}
export function omkVehicleBounds(length: number, cab: boolean, angle: number) {
  const corners = [-length / 2, length / 2].flatMap((x) =>
    [-1.6, 1.6].flatMap((y) =>
      [0, cab ? 3.36 : 2.7].map((z) =>
        project(
          transform(
            point(x, wagonDepthY(y, WAGON_ART_DEPTH), z),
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
export function containsOmkVehicle(
  v: Vehicle,
  pose: Point & { angle: number },
  p: Point,
  padding: number,
) {
  const b = omkVehicleBounds(v.length, v.brakeCab, g10Direction(pose.angle));
  return (
    p.x >= pose.x + b.left - padding &&
    p.x <= pose.x + b.right + padding &&
    p.y >= pose.y + b.top - padding &&
    p.y <= pose.y + b.bottom + padding
  );
}

function visualCapacity(
  v: Pick<Vehicle, 'capacity'> & Partial<Pick<Vehicle, 'cargo' | 'model'>>,
) {
  if (v.model && (v.cargo === 'Dachpfannen' || v.cargo === 'Rübenschnitzel'))
    return (
      wagonClass(v.model)?.goods?.find((g) => g.commodity === v.cargo)
        ?.amount ?? v.capacity
    );
  return v.capacity;
}
