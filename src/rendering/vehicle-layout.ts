import { isExpressVehicle } from './express-coach-vehicle';
import { isPwPostVehicle, containsPwPost } from './pwpost-vehicle';
import { isCcVehicle } from './cc-vehicle';
import { isPwVehicle, containsPw } from './pw-vehicle';
import { isSmlVehicle, containsSml } from './sml-vehicle';
import { isG81Vehicle, g81CouplerPoint } from './g81-vehicle';
import { isT11Vehicle, containsT11Vehicle } from './t11-vehicle';
import { isT3Vehicle, containsT3Vehicle } from './t3-vehicle';
import { isPw3Vehicle, containsPw3Vehicle } from './pw3-vehicle';
import {
  isCompartmentCoach,
  containsCompartmentCoach,
} from './compartment-coach-vehicle';
import { isOmkVehicle, containsOmkVehicle } from './omk-vehicle-layout';
import { isG10Vehicle, containsG10Vehicle } from './g10-vehicle-layout';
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
  if (isT11Vehicle(vehicle)) return containsT11Vehicle(pose, point, padding);
  if (isT3Vehicle(vehicle)) return containsT3Vehicle(pose, point, padding);
  if (isPwPostVehicle(vehicle)) return containsPwPost(pose, point, padding);
  if (isPwVehicle(vehicle)) return containsPw(pose, point, padding);
  if (isPw3Vehicle(vehicle)) return containsPw3Vehicle(pose, point, padding);
  if (isSeatedCoach(vehicle))
    return containsCompartmentCoach(pose, point, padding, vehicle.length);
  if (isSmlVehicle(vehicle)) return containsSml(vehicle, pose, point, padding);
  if (isG10Vehicle(vehicle))
    return containsG10Vehicle(vehicle, pose, point, padding);
  if (isOmkVehicle(vehicle))
    return containsOmkVehicle(vehicle, pose, point, padding);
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
  return (
    isG81Vehicle(vehicle) ||
    isT11Vehicle(vehicle) ||
    isT3Vehicle(vehicle) ||
    isPwVehicle(vehicle) ||
    isPwPostVehicle(vehicle) ||
    isSmlVehicle(vehicle) ||
    isG10Vehicle(vehicle) ||
    isOmkVehicle(vehicle) ||
    isExpressVehicle(vehicle) ||
    isCcVehicle(vehicle) ||
    isCompartmentCoach(vehicle) ||
    isPw3Vehicle(vehicle)
  );
}

function isSeatedCoach(vehicle: Vehicle) {
  return (
    isCompartmentCoach(vehicle) ||
    isCcVehicle(vehicle) ||
    isExpressVehicle(vehicle)
  );
}
