import { g10Load } from './g10-load';
import { cargoDoorStates, CLOSED_CARGO_DOORS } from '../simulation/cargo-doors';
import type { CargoDoors } from '../simulation/cargo-doors';
import { gpuActive } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';
import { VEHICLE_SELECTION_COLOR } from './vehicle-selection';
import { Container, Graphics } from './scene';
import type { GameState, Vehicle } from '../shared/types';
import type { DisplayPool } from './display-pool';
import type { MaterialPalette } from './coal-materials';
import { createG10 } from './g10-drawing';
import { updateG10Motion, orientG10Motion } from './g10-animation';
import { g10Direction, g10VehicleBounds } from './g10-vehicle-layout';
import type { VehiclePose } from './vehicle-layout';
import type { WheelPhases } from './wheel-motion';

type Entry = {
  object: Container;
  door: number;
  doorSide: number;
};
export type G10Scene = ReturnType<typeof createWorldG10>;
export function createWorldG10(
  materials: MaterialPalette,
  wheels: WheelPhases,
) {
  const entries = new Map<string, Entry>();
  const place = (
    pool: DisplayPool<Container>,
    v: Vehicle,
    selected: boolean,
    pose: VehiclePose,
  ) => {
    const gpu = gpuActive(),
      angle = gpu ? 0 : g10Direction(pose.angle);
    const object = pool.take(
      v.id,
      `g10:${v.administration}:${v.number}:${v.brakeCab}:${angle}:${g10Load(v)}`,
      () => buildG10(v, selected, angle, materials, entries, wheels),
    );
    object.position.set(pose.x, pose.y);
    if (gpu) orientG10(object, v, pose);
    showMarker(object, selected);
  };
  return {
    place,
    update: (s: GameState, _seconds: number, doors = cargoDoorStates(s)) =>
      tickG10(entries, s, wheels, doors),
  };
}
function showMarker(object: Container, selected: boolean) {
  const marker = object.getChildByLabel('g10-selection');
  if (marker) marker.visible = selected;
}
function buildG10(
  v: Vehicle,
  selected: boolean,
  angle: number,
  materials: MaterialPalette,
  entries: Map<string, Entry>,
  wheels: WheelPhases,
) {
  const object = createG10(
      v.brakeCab ? 'closed' : 'plain',
      materials,
      angle,
      false,
      undefined,
      v.administration,
      g10Load(v),
      v.number,
    ),
    old = entries.get(v.id);
  uncacheG10(object);
  const marker = g10Selection(v, angle);
  marker.label = 'g10-selection';
  marker.visible = selected;
  object.addChild(marker);
  const doors = { door: old?.door ?? 0, doorSide: old?.doorSide ?? 0 };
  updateG10Motion(object, { ...doors, wheelAngle: wheels.phase(v.id) });
  entries.set(v.id, { object, ...doors });
  return object;
}
function tickG10(
  entries: Map<string, Entry>,
  s: GameState,
  wheels: WheelPhases,
  doors: Map<string, CargoDoors>,
) {
  let changed = false;
  for (const [id, e] of entries) {
    const v = s.vehicles[id];
    if (e.object.destroyed || !v) {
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
    updateG10Motion(e.object, { ...motion, wheelAngle: wheels.phase(id) });
    changed = true;
  }
  return changed;
}
function g10Selection(v: Vehicle, angle: number) {
  const b = g10VehicleBounds(v.length, v.brakeCab, angle);
  return new Graphics()
    .roundRect(
      b.left - 0.1,
      b.top - 0.1,
      b.right - b.left + 0.2,
      b.bottom - b.top + 0.2,
      0.15,
    )
    .stroke({ color: VEHICLE_SELECTION_COLOR, width: 0.3 });
}

function uncacheG10(object: Container) {
  object.cacheAsTexture(false);
  for (const child of object.children) uncacheG10(child as Container);
}

function orientG10(object: Container, v: Vehicle, pose: VehiclePose) {
  turnObject(object, pose.angle, {
    label: 'g10-selection',
    draw: (angle) => g10Selection(v, angle),
  });
  orientG10Motion(object, pose.angle);
}
