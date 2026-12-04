import { gpuActive } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';
import { Graphics } from 'pixi.js';
import type { Container } from 'pixi.js';
import type { GameState, Vehicle } from '../shared/types';
import type { MaterialPalette } from './coal-materials';
import type { DisplayPool } from './display-pool';
import type { ArtworkPose } from './vehicle-art-layout';
import {
  createAnimatedCompartmentCoach,
  updateCoachMotion,
} from './compartment-coach-animation';
import { coachPlatformDoors } from './compartment-coach-platform';
import {
  coachVehicleLivery,
  coachVehicleBounds,
} from './compartment-coach-vehicle';
import { g10Direction } from './g10-vehicle-layout';
import { VEHICLE_SELECTION_COLOR } from './vehicle-selection';

type Entry = {
  object: Container;
  pose: ArtworkPose;
  phase: number;
  last: number;
  door: number;
  doorSide: number;
};
export function createWorldCompartmentCoaches(materials: MaterialPalette) {
  const entries = new Map<string, Entry>();
  return {
    place(
      pool: DisplayPool<Container>,
      v: Vehicle,
      selected: boolean,
      pose: ArtworkPose,
    ) {
      const angle = gpuActive() ? 0 : g10Direction(pose.angle),
        variant = coachVehicleLivery(v);
      const car = pool.take(v.id, `coach:${variant}:${angle}:${v.length}`, () =>
        buildCoach(v, pose, materials, entries),
      );
      entries.get(v.id)!.pose = pose;
      car.position.set(pose.x, pose.y);
      if (gpuActive()) turnObject(car, pose.angle, coachMarker(v.length));
      car.getChildByLabel('coach-selection')!.visible = selected;
    },
    update: (s: GameState) => animate(entries, s),
  };
}
function buildCoach(
  v: Vehicle,
  pose: ArtworkPose,
  materials: MaterialPalette,
  entries: Map<string, Entry>,
) {
  const angle = gpuActive() ? 0 : g10Direction(pose.angle),
    variant = coachVehicleLivery(v);
  const object = createAnimatedCompartmentCoach(
    variant,
    materials,
    angle,
    false,
    v.length,
  );
  object.addChild(selection(angle, v.length));
  retainCoach(entries, v, pose, object);
  return object;
}
function retainCoach(
  entries: Map<string, Entry>,
  v: Vehicle,
  pose: ArtworkPose,
  object: Container,
) {
  const old = entries.get(v.id);
  const entry: Entry = {
    object,
    pose,
    phase: old?.phase ?? 0,
    last: old?.last ?? v.mileage,
    door: old?.door ?? 0,
    doorSide: old?.doorSide ?? 0,
  };
  entries.set(v.id, entry);
  updateCoachMotion(object, {
    door: entry.door,
    doorSide: entry.doorSide,
    wheelAngle: entry.phase,
  });
}
function animate(entries: Map<string, Entry>, s: GameState) {
  let changed = false;
  for (const [id, e] of entries) {
    const v = s.vehicles[id];
    if (e.object.destroyed || !v) {
      entries.delete(id);
      continue;
    }
    changed = animateCoach(e, v, s) || changed;
  }
  return changed;
}
function animateCoach(e: Entry, v: Vehicle, s: GameState) {
  const doors = coachPlatformDoors(s, e.pose);
  const distance = Math.max(0, v.mileage - e.last) * 1000;
  e.last = v.mileage;
  if (doors.door === e.door && doors.doorSide === e.doorSide && distance === 0)
    return false;
  e.door = doors.door;
  e.doorSide = doors.doorSide;
  e.phase = (e.phase - (distance / 0.5) * v.facing) % (Math.PI * 2);
  updateCoachMotion(e.object, { ...doors, wheelAngle: e.phase });
  return true;
}
function selection(angle: number, length: number) {
  const b = coachVehicleBounds(angle, length);
  const marker = new Graphics()
    .roundRect(
      b.left - 0.1,
      b.top - 0.1,
      b.right - b.left + 0.2,
      b.bottom - b.top + 0.2,
      0.15,
    )
    .stroke({ color: VEHICLE_SELECTION_COLOR, width: 0.3 });
  marker.label = 'coach-selection';
  return marker;
}

function coachMarker(length: number) {
  return {
    label: 'coach-selection',
    draw: (angle: number) => selection(angle, length),
  };
}
