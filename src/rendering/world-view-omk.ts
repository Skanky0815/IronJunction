import { cargoDoorStates, CLOSED_CARGO_DOORS } from '../simulation/cargo-doors';
import type { CargoDoors } from '../simulation/cargo-doors';
import { gpuActive } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';
import { Container, Graphics } from './scene';
import type { GameState, Vehicle } from '../shared/types';
import type { MaterialPalette } from './coal-materials';
import type { DisplayPool } from './display-pool';
import type { VehiclePose } from './vehicle-layout';
import { createOmk } from './omk-drawing';
import { updateOmkMotion, orientOmkMotion } from './omk-motion';
import {
  omkFill,
  omkVehicleBounds,
  omkVehicleVariant,
} from './omk-vehicle-layout';
import { g10Direction } from './g10-vehicle-layout';
import { VEHICLE_SELECTION_COLOR } from './vehicle-selection';
import type { WheelPhases } from './wheel-motion';

type Entry = { object: Container; door: number; doorSide: number };
export function createWorldOmk(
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
      const gpu = gpuActive(),
        angle = gpu ? 0 : g10Direction(pose.angle);
      const key = `omk:${v.number}:${v.administration}:${v.brakeCab}:${v.length}:${omkVehicleVariant(v)}:${omkFill(v)}:${angle}`;
      const object = pool.take(v.id, key, () =>
        build(v, angle, materials, entries, wheels),
      );
      object.position.set(pose.x, pose.y);
      if (gpu) orientOmk(object, v, pose);
      object.getChildByLabel('omk-selection')!.visible = selected;
    },
    update: (s: GameState, _seconds: number, doors = cargoDoorStates(s)) =>
      tick(entries, s, wheels, doors),
  };
}
function build(
  v: Vehicle,
  angle: number,
  materials: MaterialPalette,
  entries: Map<string, Entry>,
  wheels: WheelPhases,
) {
  const phase = wheels.phase(v.id);
  const old = entries.get(v.id);
  const doors = { door: old?.door ?? 0, doorSide: old?.doorSide ?? 0 };
  const object = createOmk(
    omkVehicleVariant(v),
    materials,
    angle,
    false,
    omkFill(v),
    undefined,
    v.administration,
    v.number,
  );
  object.addChild(selection(v, angle));
  updateOmkMotion(object, { ...doors, wheelAngle: phase });
  entries.set(v.id, { object, ...doors });
  return object;
}
function tick(
  entries: Map<string, Entry>,
  s: GameState,
  wheels: WheelPhases,
  doors: Map<string, CargoDoors>,
) {
  let changed = false;
  for (const [id, e] of entries) {
    const v = s.vehicles[id];
    if (!v || e.object.destroyed) {
      entries.delete(id);
      continue;
    }
    const motion = doors.get(id) ?? CLOSED_CARGO_DOORS;
    if (
      motion.door === e.door &&
      motion.doorSide === e.doorSide &&
      !wheels.moved(id)
    )
      continue;
    Object.assign(e, motion);
    updateOmkMotion(e.object, { ...motion, wheelAngle: wheels.phase(id) });
    changed = true;
  }
  return changed;
}
function selection(v: Vehicle, angle: number) {
  const b = omkVehicleBounds(v.length, v.brakeCab, angle);
  const marker = new Graphics()
    .roundRect(
      b.left - 0.1,
      b.top - 0.1,
      b.right - b.left + 0.2,
      b.bottom - b.top + 0.2,
      0.15,
    )
    .stroke({ color: VEHICLE_SELECTION_COLOR, width: 0.3 });
  marker.label = 'omk-selection';
  return marker;
}

function orientOmk(object: Container, v: Vehicle, pose: VehiclePose) {
  turnObject(object, pose.angle, {
    label: 'omk-selection',
    draw: (angle) => selection(v, angle),
  });
  orientOmkMotion(object, pose.angle);
}
