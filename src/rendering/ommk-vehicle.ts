import { saxA10Style } from '../shared/saxon-a10';
import type { Point, Vehicle } from '../shared/types';
import type { AnchorNames } from './vehicle-catalog-anchors';
import { point, project, transform } from './modular/assembly';
import { ommkSpec, type OmmkVariant } from './ommk-spec';
import { bulkLoadOf, bulkSuffix } from './cargo-bed';
export const OTMMK_MODEL = 'Otmmk · Hochbordwagen mit Seitenklappen';
export const isOmmkVehicle = (v: Pick<Vehicle, 'model' | 'kind'>) =>
  v.kind === 'wagon' &&
  (!!saxA10Style(v.model) ||
    v.model.startsWith('Ommk ·') ||
    v.model === OTMMK_MODEL);
export function ommkVehicleVariant(
  v: Pick<Vehicle, 'model' | 'brakeCab' | 'load' | 'cargo'>,
): OmmkVariant {
  const base =
    v.model === OTMMK_MODEL
      ? 'highCab'
      : `normal${v.brakeCab ? 'Cab' : 'Plain'}`;
  const load = v.load <= 0 ? '' : bulkSuffix(bulkLoadOf(v.cargo) ?? 'gravel');
  return `${base}${load}` as OmmkVariant;
}
const endName = (end: number) => (end > 0 ? 'front' : 'rear');
export const OMMK_ANCHORS: AnchorNames = {
  tail: (end, side) => `tail:upper:${endName(end)}:${side}`,
  buffer: (end) => `buffer:${endName(end)}:${-end}`,
  shunter: (end) => `shunter:${endName(end)}:right`,
};
export function ommkVehicleBounds(v: Vehicle, angle: number) {
  const spec = ommkSpec(ommkVehicleVariant(v)),
    top = spec.cab ? (spec.high ? 3.66 : 3.36) : spec.top + 0.18;
  const corners = [-v.length / 2, v.length / 2].flatMap((x) =>
    [-1.53, 1.53].flatMap((y) =>
      [0, top].map((z) => project(transform(point(x, y, z), point(), angle))),
    ),
  );
  return {
    left: Math.min(...corners.map((p) => p.x)),
    right: Math.max(...corners.map((p) => p.x)),
    top: Math.min(...corners.map((p) => p.y)),
    bottom: Math.max(...corners.map((p) => p.y)),
  };
}
export function containsOmmkVehicle(
  v: Vehicle,
  pose: Point & { angle: number },
  p: Point,
  padding: number,
) {
  const b = ommkVehicleBounds(v, pose.angle);
  return (
    p.x >= pose.x + b.left - padding &&
    p.x <= pose.x + b.right + padding &&
    p.y >= pose.y + b.top - padding &&
    p.y <= pose.y + b.bottom + padding
  );
}
