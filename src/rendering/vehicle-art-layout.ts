import type { GameState, Vehicle } from '../shared/types';
import { COUPLER_GAP, vehiclePoses } from '../simulation/track';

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

export function artPlacement(
  layout: VehicleArtLayout,
  length: number,
  frontExtension = 0,
  rearExtension = 0,
) {
  const scale = length / (layout.frontBufferX - layout.rearBufferX);
  const centerX = (layout.frontBufferX + layout.rearBufferX) / 2;
  const stretchX = (length + frontExtension + rearExtension) / length;
  const offsetX = (frontExtension - rearExtension) / 2;
  return {
    scale,
    stretchX,
    offsetX,
    visualOffsetY:
      layout.nearWheelContactY === undefined
        ? 0
        : 1.435 / 2 - (layout.nearWheelContactY - layout.centerY) * scale,
    anchor: {
      x: (centerX - layout.frame.x) / layout.frame.width,
      y: (layout.centerY - layout.frame.y) / layout.frame.height,
    },
    toLocal: (p: PixelPoint): PixelPoint => ({
      x: (p.x - centerX) * scale * stretchX + offsetX,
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
  frontExtension?: number;
  rearExtension?: number;
};

export function coupledArtworkPoses(state: GameState, enabled = true) {
  const extensions = new Map<
    string,
    { frontExtension: number; rearExtension: number }
  >();
  if (enabled)
    for (const consist of state.consists) {
      for (const [i, id] of consist.vehicleIds.entries()) {
        const vehicle = state.vehicles[id];
        if (!vehicleArtKey(vehicle)) continue;
        const head =
          i > 0 && vehicleArtKey(state.vehicles[consist.vehicleIds[i - 1]])
            ? COUPLER_GAP / 2
            : 0;
        const tail =
          i < consist.vehicleIds.length - 1 &&
          vehicleArtKey(state.vehicles[consist.vehicleIds[i + 1]])
            ? COUPLER_GAP / 2
            : 0;
        extensions.set(id, {
          frontExtension: vehicle.facing === 1 ? head : tail,
          rearExtension: vehicle.facing === 1 ? tail : head,
        });
      }
    }
  return vehiclePoses(state).map((pose) => ({
    ...pose,
    ...extensions.get(pose.id),
  }));
}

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
  const key = vehicleArtKey(vehicle);
  if (!key) return false;
  const layout = VEHICLE_ART_LAYOUTS[key];
  const placement = artPlacement(
    layout,
    vehicle.length,
    pose.frontExtension,
    pose.rearExtension,
  );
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
  if (key) {
    const layout = VEHICLE_ART_LAYOUTS[key];
    distance = artPlacement(
      layout,
      vehicle.length,
      pose.frontExtension,
      pose.rearExtension,
    ).toLocal({
      x: sign === 1 ? layout.frontCouplerX : layout.rearCouplerX,
      y: layout.centerY,
    }).x;
  }
  return {
    x: pose.x + Math.cos(pose.angle) * distance,
    y: pose.y + Math.sin(pose.angle) * distance,
  };
}

export function vehicleCouplingLinks(state: GameState, poses: ArtworkPose[]) {
  const byId = new Map(poses.filter((p) => !p.offstage).map((p) => [p.id, p]));
  const end = (id: string, towardsHead: boolean): PixelPoint | null => {
    const pose = byId.get(id),
      vehicle = state.vehicles[id];
    if (!pose || !vehicle) return null;
    return couplerEnd(vehicle, pose, towardsHead);
  };
  return state.consists.flatMap((consist) =>
    consist.vehicleIds.slice(1).flatMap((id, i) => {
      const from = end(consist.vehicleIds[i], false),
        to = end(id, true);
      return from && to ? [{ from, to }] : [];
    }),
  );
}
