import { gpuActive } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';
import { Graphics } from './scene';
import type { Container } from './scene';
import type { GameState, Vehicle } from '../shared/types';
import type { MaterialPalette } from './coal-materials';
import type { DisplayPool } from './display-pool';
import type { VehiclePose } from './vehicle-layout';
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
import type { WheelPhases } from './wheel-motion';

type Entry = {
  object: Container;
  pose: VehiclePose;
  door: number;
  doorSide: number;
};
export function createWorldCompartmentCoaches(
  materials: MaterialPalette,
  wheels: WheelPhases,
) {
  const entries = new Map<string, Entry>();
  return {
    place(
      pool: DisplayPool<Container>,
      v: Vehicle,
      selected: boolean,
      pose: VehiclePose,
    ) {
      const angle = gpuActive() ? 0 : g10Direction(pose.angle),
        variant = coachVehicleLivery(v);
      const car = pool.take(
        v.id,
        `coach:${variant}:${angle}:${v.length}:${v.number}`,
        () => buildCoach(v, pose, materials, entries, wheels),
      );
      entries.get(v.id)!.pose = pose;
      car.position.set(pose.x, pose.y);
      if (gpuActive()) turnObject(car, pose.angle, coachMarker(v.length));
      car.getChildByLabel('coach-selection')!.visible = selected;
    },
    update: (s: GameState) => animate(entries, s, wheels),
  };
}
function buildCoach(
  v: Vehicle,
  pose: VehiclePose,
  materials: MaterialPalette,
  entries: Map<string, Entry>,
  wheels: WheelPhases,
) {
  const angle = gpuActive() ? 0 : g10Direction(pose.angle),
    variant = coachVehicleLivery(v);
  const object = createAnimatedCompartmentCoach(
    variant,
    materials,
    angle,
    false,
    v.length,
    v.number,
  );
  object.addChild(selection(angle, v.length));
  retainCoach(entries, v, pose, object, wheels.phase(v.id));
  return object;
}
function retainCoach(
  entries: Map<string, Entry>,
  v: Vehicle,
  pose: VehiclePose,
  object: Container,
  phase: number,
) {
  const old = entries.get(v.id);
  const entry: Entry = {
    object,
    pose,
    door: old?.door ?? 0,
    doorSide: old?.doorSide ?? 0,
  };
  entries.set(v.id, entry);
  updateCoachMotion(object, {
    door: entry.door,
    doorSide: entry.doorSide,
    wheelAngle: phase,
  });
}
function animate(
  entries: Map<string, Entry>,
  s: GameState,
  wheels: WheelPhases,
) {
  let changed = false;
  for (const [id, e] of entries) {
    const v = s.vehicles[id];
    if (e.object.destroyed || !v) {
      entries.delete(id);
      continue;
    }
    changed = animateCoach(e, s, wheels.moved(id), wheels.phase(id)) || changed;
  }
  return changed;
}
function animateCoach(e: Entry, s: GameState, moved: boolean, phase: number) {
  const doors = coachPlatformDoors(s, e.pose);
  if (doors.door === e.door && doors.doorSide === e.doorSide && !moved)
    return false;
  e.door = doors.door;
  e.doorSide = doors.doorSide;
  updateCoachMotion(e.object, { ...doors, wheelAngle: phase });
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

export function coachMarker(length: number) {
  return {
    label: 'coach-selection',
    draw: (angle: number) => selection(angle, length),
  };
}
