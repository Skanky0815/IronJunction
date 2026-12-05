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

export type VehicleArtKey =
  't3' | 'open' | 'g10' | 'g8' | 't11' | 'b3' | 'c3' | 'd3';
const ART_WITH_BRAKE_CAB: VehicleArtKey[] = ['g10', 'b3', 'c3', 'd3'];

export function artShowsBrakeCab(key: VehicleArtKey) {
  return ART_WITH_BRAKE_CAB.includes(key);
}

type PixelPoint = { x: number; y: number };
export type VehicleArtLayout = {
  frame: { x: number; y: number; width: number; height: number };
  rearBufferX: number;
  frontBufferX: number;
  centerY: number;
  nearWheelContactY?: number;
  rearCouplerX: number;
  frontCouplerX: number;
  interior?: { x: number; y: number; width: number; height: number };
};

export const VEHICLE_ART_LAYOUTS: Record<VehicleArtKey, VehicleArtLayout> = {
  t3: {
    frame: {
      x: 108,
      y: 177,
      width: 1542,
      height: 588,
    },
    rearBufferX: 110,
    frontBufferX: 1646,
    centerY: 545,
    nearWheelContactY: 753,
    rearCouplerX: 150,
    frontCouplerX: 1605,
  },
  g8: {
    frame: {
      x: 94,
      y: 190,
      width: 1984,
      height: 368,
    },
    rearBufferX: 96,
    frontBufferX: 2074,
    centerY: 395,
    nearWheelContactY: 553,
    rearCouplerX: 107,
    frontCouplerX: 2067,
  },
  t11: {
    frame: {
      x: 157,
      y: 109,
      width: 1857,
      height: 545,
    },
    rearBufferX: 159,
    frontBufferX: 2011,
    centerY: 427,
    nearWheelContactY: 650,
    rearCouplerX: 180,
    frontCouplerX: 1991,
  },
  open: {
    frame: {
      x: 123,
      y: 107,
      width: 1931,
      height: 559,
    },
    rearBufferX: 125,
    frontBufferX: 2050,
    centerY: 545,
    rearCouplerX: 155,
    frontCouplerX: 2023,
    interior: {
      x: 295,
      y: 220,
      width: 1570,
      height: 215,
    },
  },
  g10: {
    frame: {
      x: 66,
      y: 59,
      width: 2043,
      height: 598,
    },
    rearBufferX: 68,
    frontBufferX: 2105,
    centerY: 415,
    nearWheelContactY: 650,
    rearCouplerX: 86,
    frontCouplerX: 2092,
  },
  b3: {
    frame: {
      x: 101,
      y: 131,
      width: 2000,
      height: 489,
    },
    rearBufferX: 104,
    frontBufferX: 2098,
    centerY: 390,
    nearWheelContactY: 615,
    rearCouplerX: 124,
    frontCouplerX: 2075,
  },
  c3: {
    frame: {
      x: 102,
      y: 133,
      width: 1988,
      height: 485,
    },
    rearBufferX: 104,
    frontBufferX: 2086,
    centerY: 390,
    nearWheelContactY: 614,
    rearCouplerX: 124,
    frontCouplerX: 2064,
  },
  d3: {
    frame: {
      x: 101,
      y: 130,
      width: 1996,
      height: 490,
    },
    rearBufferX: 104,
    frontBufferX: 2094,
    centerY: 390,
    nearWheelContactY: 616,
    rearCouplerX: 124,
    frontCouplerX: 2072,
  },
};

export function vehicleArtKey(
  vehicle: Pick<Vehicle, 'model' | 'kind'>,
): VehicleArtKey | null {
  if (vehicle.kind === 'locomotive') {
    if (vehicle.model === 'Preußische T 3') return 't3';
    if (vehicle.model === 'Preußische G 8.1') return 'g8';
    if (vehicle.model === 'Preußische T 11') return 't11';
    return null;
  }
  if (
    vehicle.kind === 'coach' &&
    vehicle.model.startsWith('Preußischer Abteilwagen')
  ) {
    if (vehicle.model.endsWith('· II. Klasse')) return 'b3';
    if (vehicle.model.endsWith('· IV. Klasse')) return 'd3';
    if (vehicle.model.endsWith('· III. Klasse')) return 'c3';
    return null;
  }
  if (vehicle.kind !== 'wagon') return null;
  if (vehicle.model.startsWith('Om ·')) return 'open';
  if (vehicle.model.startsWith('G ·')) return 'g10';
  return null;
}

export function artPlacement(layout: VehicleArtLayout, length: number) {
  const scale = length / (layout.frontBufferX - layout.rearBufferX);
  const centerX = (layout.frontBufferX + layout.rearBufferX) / 2;
  return {
    scale,
    visualOffsetY:
      layout.nearWheelContactY === undefined
        ? 0
        : 1.435 / 2 - (layout.nearWheelContactY - layout.centerY) * scale,
    anchor: {
      x: (centerX - layout.frame.x) / layout.frame.width,
      y: (layout.centerY - layout.frame.y) / layout.frame.height,
    },
    toLocal: (p: PixelPoint): PixelPoint => ({
      x: (p.x - centerX) * scale,
      y: (p.y - layout.centerY) * scale,
    }),
  };
}

export type ArtworkPose = {
  id: string;
  x: number;
  y: number;
  angle: number;
  offstage: boolean;
};

export function uprightArtworkTransform(angle: number) {
  const mirrored = Math.cos(angle) < 0;
  return {
    rotation: mirrored ? angle + Math.PI : angle,
    scaleX: mirrored ? -1 : 1,
  };
}

export function containsVehicleArtwork(
  vehicle: Vehicle,
  pose: ArtworkPose,
  point: PixelPoint,
  padding: number,
): boolean {
  if (pose.offstage) return false;
  if (isT11Vehicle(vehicle)) return containsT11Vehicle(pose, point, padding);
  if (isT3Vehicle(vehicle)) return containsT3Vehicle(pose, point, padding);
  if (isPwPostVehicle(vehicle)) return containsPwPost(pose, point, padding);
  if (isPwVehicle(vehicle)) return containsPw(pose, point, padding);
  if (isPw3Vehicle(vehicle)) return containsPw3Vehicle(pose, point, padding);
  if (isCompartmentCoach(vehicle) || isCcVehicle(vehicle))
    return containsCompartmentCoach(pose, point, padding, vehicle.length);
  if (isSmlVehicle(vehicle)) return containsSml(vehicle, pose, point, padding);
  if (isG10Vehicle(vehicle))
    return containsG10Vehicle(vehicle, pose, point, padding);
  if (isOmkVehicle(vehicle))
    return containsOmkVehicle(vehicle, pose, point, padding);
  const key = vehicleArtKey(vehicle);
  if (!key) return false;
  return containsSprite(vehicle, pose, point, padding, key);
}
function containsSprite(
  vehicle: Vehicle,
  pose: ArtworkPose,
  point: PixelPoint,
  padding: number,
  key: keyof typeof VEHICLE_ART_LAYOUTS,
) {
  const layout = VEHICLE_ART_LAYOUTS[key];
  const placement = artPlacement(layout, vehicle.length);
  const first = placement.toLocal(layout.frame);
  const last = placement.toLocal({
    x: layout.frame.x + layout.frame.width,
    y: layout.frame.y + layout.frame.height,
  });
  const { x, y } = uprightLocalPoint(pose, point, placement.visualOffsetY);
  return (
    x >= first.x - padding &&
    x <= last.x + padding &&
    y >= first.y - padding &&
    y <= last.y + padding
  );
}

function uprightLocalPoint(
  pose: ArtworkPose,
  point: PixelPoint,
  visualOffsetY: number,
): PixelPoint {
  const dx = point.x - pose.x,
    dy = point.y - pose.y;
  const transform = uprightArtworkTransform(pose.angle);
  return {
    x:
      (Math.cos(transform.rotation) * dx + Math.sin(transform.rotation) * dy) *
      transform.scaleX,
    y:
      -Math.sin(transform.rotation) * dx +
      Math.cos(transform.rotation) * dy -
      visualOffsetY,
  };
}

function couplerEnd(
  vehicle: Vehicle,
  pose: ArtworkPose,
  towardsHead: boolean,
): PixelPoint {
  const key = vehicleArtKey(vehicle);
  const sign = (towardsHead ? 1 : -1) * vehicle.facing;
  let distance = (sign * vehicle.length) / 2;
  if (isModularWagon(vehicle)) distance = sign * (vehicle.length / 2 - 0.2);
  else if (key) {
    const layout = VEHICLE_ART_LAYOUTS[key];
    distance = artPlacement(layout, vehicle.length).toLocal({
      x: sign === 1 ? layout.frontCouplerX : layout.rearCouplerX,
      y: layout.centerY,
    }).x;
  }
  return {
    x: pose.x + Math.cos(pose.angle) * distance,
    y:
      pose.y +
      Math.sin(pose.angle) * distance -
      (isModularWagon(vehicle) ? 0.55 * 1.04 : 0),
  };
}

export function vehicleCouplingLinks(state: GameState, poses: ArtworkPose[]) {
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

function isModularWagon(vehicle: Vehicle) {
  return (
    isG81Vehicle(vehicle) ||
    isT11Vehicle(vehicle) ||
    isT3Vehicle(vehicle) ||
    isPwVehicle(vehicle) ||
    isPwPostVehicle(vehicle) ||
    isSmlVehicle(vehicle) ||
    isG10Vehicle(vehicle) ||
    isOmkVehicle(vehicle) ||
    isCcVehicle(vehicle) ||
    isCompartmentCoach(vehicle) ||
    isPw3Vehicle(vehicle)
  );
}
