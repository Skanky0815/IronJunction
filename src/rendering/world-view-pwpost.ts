import { Graphics } from './scene';
import type { Container } from './scene';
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
import { coachPlatformDoors } from './compartment-coach-platform';
import { isPostVehicle } from './pwpost-vehicle';
import { pwPostBounds } from './pwpost-vehicle';
import { VEHICLE_SELECTION_COLOR } from './vehicle-selection';
import type { WheelPhases } from './wheel-motion';
type Entry = { pose: VehiclePose; object: Container; doors: CargoDoors };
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
      s?: GameState,
    ) => place(scene, pool, v, selected, pose, s),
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
    e.doors =
      v.kind === 'coach' && isPostVehicle(v)
        ? coachPlatformDoors(s, e.pose)
        : (doors.get(id) ?? CLOSED_CARGO_DOORS);
    changed =
      updatePwPostMotion(e.object, {
        ...e.doors,
        loaded: v.load > 0,
        wheelAngle: wheels.phase(id),
      }) || changed;
  }
  return changed;
}
function selection(angle: number, length: number) {
  const b = pwPostBounds(angle, length);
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
  s?: GameState,
) {
  const gpu = gpuActive(),
    angle = gpu ? 0 : pose.angle;
  const key = `${v.model}:${v.number}:${angle}`;
  const car = pool.take(v.id, key, () => build(scene, v, angle, pose));
  car.position.set(pose.x, pose.y);
  if (gpu)
    turnObject(car, pose.angle, {
      label: 'pwpost-selection',
      draw: (a) => selection(a, v.length),
    });
  orientPwPostMotion(car, pose.angle);
  car.getChildByLabel('pwpost-selection')!.visible = selected;
  const entry = scene.entries.get(v.id)!;
  entry.pose = pose;
  if (s && v.kind === 'coach' && isPostVehicle(v))
    entry.doors = coachPlatformDoors(s, pose);
  updatePwPostMotion(car, {
    ...entry.doors,
    loaded: v.load > 0,
    wheelAngle: scene.wheels.phase(v.id),
  });
}
function build(
  { materials, entries }: Scene,
  v: Vehicle,
  angle: number,
  pose: VehiclePose,
) {
  const object = createAnimatedPwPost(
    materials,
    angle,
    isPostVehicle(v),
    v.number,
  );
  object.addChild(selection(angle, v.length));
  entries.set(v.id, { pose, object, doors: CLOSED_CARGO_DOORS });
  return object;
}
