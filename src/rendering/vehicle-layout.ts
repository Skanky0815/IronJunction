import { vehicleEntry } from './vehicle-catalog';
import type { Vehicle } from '../shared/types';

type PixelPoint = { x: number; y: number };
export type VehiclePose = {
  id: string;
  x: number;
  y: number;
  angle: number;
  offstage: boolean;
  trackHeight?: number;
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
export function isModeledVehicle(vehicle: Vehicle) {
  return !!vehicleEntry(vehicle);
}
