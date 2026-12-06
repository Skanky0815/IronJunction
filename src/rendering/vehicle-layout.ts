import { isP8Vehicle, p8CouplerPoint } from './p8-vehicle';
import { isG81Vehicle, g81CouplerPoint } from './g81-vehicle';
import { vehicleEntry } from './vehicle-catalog';
import type { GameState, Vehicle } from '../shared/types';

type PixelPoint = { x: number; y: number };
export type VehiclePose = {
  id: string;
  x: number;
  y: number;
  angle: number;
  offstage: boolean;
};
export function containsVehicle(
  vehicle: Vehicle,
  pose: VehiclePose,
  point: PixelPoint,
  padding: number,
): boolean {
  if (pose.offstage) return false;
  const hit = vehicleEntry(vehicle)?.contains;
  if (hit) return hit(vehicle, pose, point, padding);
  const dx = point.x - pose.x,
    dy = point.y - pose.y;
  return (
    Math.abs(dx * Math.cos(pose.angle) + dy * Math.sin(pose.angle)) <=
      vehicle.length / 2 + padding &&
    Math.abs(-dx * Math.sin(pose.angle) + dy * Math.cos(pose.angle)) <=
      1.6 + padding
  );
}
function couplerEnd(
  vehicle: Vehicle,
  pose: VehiclePose,
  towardsHead: boolean,
): PixelPoint {
  const sign = (towardsHead ? 1 : -1) * vehicle.facing;
  const modular = isModeledVehicle(vehicle);
  const distance = sign * (vehicle.length / 2 - (modular ? 0.2 : 0));
  return {
    x: pose.x + Math.cos(pose.angle) * distance,
    y: pose.y + Math.sin(pose.angle) * distance - (modular ? 0.55 * 1.04 : 0),
  };
}
export function vehicleCouplingLinks(state: GameState, poses: VehiclePose[]) {
  const byId = new Map(poses.filter((p) => !p.offstage).map((p) => [p.id, p]));
  const end = (id: string, towardsHead: boolean): PixelPoint | null => {
    const pose = byId.get(id),
      vehicle = state.vehicles[id];
    if (!pose || !vehicle) return null;
    if (isP8Vehicle(vehicle))
      return p8CouplerPoint(state, vehicle, towardsHead);
    return isG81Vehicle(vehicle)
      ? g81CouplerPoint(state, vehicle, towardsHead)
      : couplerEnd(vehicle, pose, towardsHead);
  };
  return state.consists.flatMap((consist) =>
    consist.vehicleIds.slice(1).flatMap((id, i) => {
      const from = end(consist.vehicleIds[i], false),
        to = end(id, true);
      return from && to ? [{ from, to }] : [];
    }),
  );
}

export function isModeledVehicle(vehicle: Vehicle) {
  return !!vehicleEntry(vehicle);
}
