import { Graphics } from 'pixi.js';
import type { Container } from 'pixi.js';
import type { GameState, Vehicle } from '../shared/types';
import type { MaterialPalette } from './coal-materials';
import type { DisplayPool } from './display-pool';
import {
  createAnimatedExpress,
  updateExpressMotion,
} from './express-coach-animation';
import { expressVehicleVariant } from './express-coach-vehicle';
import { expressTrackPose, expressTrackGangways } from './express-coach-track';
import { expressArticulation } from './express-coach-articulation';
import { pwPostPalette } from './pwpost-drawing';
import { coachPlatformDoors } from './compartment-coach-platform';
import { coachVehicleBounds } from './compartment-coach-vehicle';
import { gpuModelOf } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';
import { VEHICLE_SELECTION_COLOR } from './vehicle-selection';
type Entry = {
  object: Container;
  mileage: number;
  phase: number;
  pose: ReturnType<typeof expressTrackPose>;
  articulate: ReturnType<typeof expressArticulation>;
};
export function createWorldExpress(materials: MaterialPalette) {
  const entries = new Map<string, Entry>();
  return {
    place(
      pool: DisplayPool<Container>,
      v: Vehicle,
      selected: boolean,
      s: GameState,
    ) {
      const variant = expressVehicleVariant(v)!,
        pose = expressTrackPose(s, v);
      const object = pool.take(v.id, `express:${variant}`, () =>
        buildExpress(v, pose, materials, entries),
      );
      const e = entries.get(v.id)!;
      e.pose = pose;
      object.position.set(pose.x, pose.y);
      turnObject(object, pose.angle, {
        label: 'express-selection',
        draw: (a) => selection(a, v.length),
      });
      e.articulate(pose, expressTrackGangways(s, v), e.phase);
      object.getChildByLabel('express-selection')!.visible = selected;
    },
    update: (s: GameState) => updateEntries(entries, s),
  };
}
function selection(angle: number, length: number) {
  const b = coachVehicleBounds(angle, length);
  return new Graphics({ label: 'express-selection' })
    .roundRect(
      b.left - 0.1,
      b.top - 0.1,
      b.right - b.left + 0.2,
      b.bottom - b.top + 0.2,
      0.15,
    )
    .stroke({ color: VEHICLE_SELECTION_COLOR, width: 0.3 });
}
function updateEntries(entries: Map<string, Entry>, s: GameState) {
  let changed = false;
  for (const [id, e] of entries) {
    if (!s.vehicles[id] || e.object.destroyed) {
      entries.delete(id);
      continue;
    }
    const vehicle = s.vehicles[id];
    const distance = Math.max(0, vehicle.mileage - e.mileage) * 1000;
    e.mileage = vehicle.mileage;
    e.phase = (e.phase - (distance * vehicle.facing) / 0.5) % (2 * Math.PI);
    if (distance) {
      e.articulate(e.pose, expressTrackGangways(s, vehicle), e.phase);
      changed = true;
    }
    const motion = coachPlatformDoors(s, { ...e.pose, id, offstage: false });
    const updated = updateExpressMotion(e.object, {
      door: motion.door,
      side: motion.doorSide,
    });
    if (updated)
      gpuModelOf(
        e.object.getChildByLabel('express-moving-doors') as Graphics,
      )?.place(0, 0, e.pose.angle);
    changed = updated || changed;
  }
  return changed;
}

function buildExpress(
  v: Vehicle,
  pose: ReturnType<typeof expressTrackPose>,
  materials: MaterialPalette,
  entries: Map<string, Entry>,
) {
  const variant = expressVehicleVariant(v)!;
  const object = animatedVehicle(variant, materials);
  entries.set(v.id, {
    object,
    mileage: v.mileage,
    phase: 0,
    pose,
    articulate: expressArticulation(
      object,
      variant,
      pwPostPalette(materials),
      0,
    ),
  });
  object.addChild(selection(0, v.length));
  return object;
}

function animatedVehicle(
  variant: NonNullable<ReturnType<typeof expressVehicleVariant>>,
  materials: MaterialPalette,
) {
  return createAnimatedExpress(
    variant,
    materials,
    0,
    false,
    [0, 0],
    'none',
    true,
  );
}
