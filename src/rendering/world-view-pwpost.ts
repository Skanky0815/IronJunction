import { Graphics } from 'pixi.js';
import type { Container } from 'pixi.js';
import type { GameState, Vehicle } from '../shared/types';
import { CLOSED_CARGO_DOORS, type CargoDoors } from '../simulation/cargo-doors';
import type { MaterialPalette } from './coal-materials';
import type { DisplayPool } from './display-pool';
import type { VehiclePose } from './vehicle-layout';
import { gpuActive } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';
import {
  createAnimatedPwPost,
  orientPwPostMotion,
  updatePwPostMotion,
} from './pwpost-animation';
import { pwPostBounds } from './pwpost-vehicle';
import { VEHICLE_SELECTION_COLOR } from './vehicle-selection';
import type { WheelPhases } from './wheel-motion';
type Entry = { object: Container; doors: CargoDoors };
type Scene = {
  materials: MaterialPalette;
  entries: Map<string, Entry>;
  wheels: WheelPhases;
};
export function createWorldPwPost(
  materials: MaterialPalette,
  wheels: WheelPhases,
) {
  const scene = { materials, entries: new Map<string, Entry>(), wheels };
  return {
    place: (
      pool: DisplayPool<Container>,
      v: Vehicle,
      selected: boolean,
      pose: VehiclePose,
    ) => place(scene, pool, v, selected, pose),
    update: (
      s: GameState,
      _seconds: number,
      doors = new Map<string, CargoDoors>(),
    ) => animate(scene, s, doors),
  };
}
function animate(
  { entries, wheels }: Scene,
  s: GameState,
  doors: Map<string, CargoDoors>,
) {
  let changed = false;
  for (const [id, e] of entries) {
    const v = s.vehicles[id];
    if (!v || e.object.destroyed) {
      entries.delete(id);
      continue;
    }
    e.doors = doors.get(id) ?? CLOSED_CARGO_DOORS;
    changed =
      updatePwPostMotion(e.object, {
        door: e.doors.door,
        doorSide: e.doors.doorSide,
        loaded: v.load > 0,
        wheelAngle: wheels.phase(id),
      }) || changed;
  }
  return changed;
}
function selection(angle: number) {
  const b = pwPostBounds(angle);
  return new Graphics({ label: 'pwpost-selection' })
    .roundRect(
      b.left - 0.1,
      b.top - 0.1,
      b.right - b.left + 0.2,
      b.bottom - b.top + 0.2,
      0.12,
    )
    .stroke({ color: VEHICLE_SELECTION_COLOR, width: 0.3 });
}

function place(
  scene: Scene,
  pool: DisplayPool<Container>,
  v: Vehicle,
  selected: boolean,
  pose: VehiclePose,
) {
  const gpu = gpuActive(),
    angle = gpu ? 0 : pose.angle;
  const car = pool.take(v.id, `pwpost:${angle}`, () => build(scene, v, angle));
  car.position.set(pose.x, pose.y);
  if (gpu)
    turnObject(car, pose.angle, {
      label: 'pwpost-selection',
      draw: selection,
    });
  orientPwPostMotion(car, pose.angle);
  car.getChildByLabel('pwpost-selection')!.visible = selected;
  const doors = scene.entries.get(v.id)?.doors ?? CLOSED_CARGO_DOORS;
  updatePwPostMotion(car, {
    door: doors.door,
    doorSide: doors.doorSide,
    loaded: v.load > 0,
    wheelAngle: scene.wheels.phase(v.id),
  });
}
function build({ materials, entries }: Scene, v: Vehicle, angle: number) {
  const object = createAnimatedPwPost(materials, angle);
  object.addChild(selection(angle));
  entries.set(v.id, { object, doors: CLOSED_CARGO_DOORS });
  return object;
}
