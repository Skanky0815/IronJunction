import { Graphics, type Container } from 'pixi.js';
import type { GameState, Vehicle } from '../shared/types';
import type { DisplayPool } from './display-pool';
import type { MaterialPalette } from './coal-materials';
import type { WheelPhases } from './wheel-motion';
import { createPfw, updatePfw } from './pfw-drawing';
import { CLOSED_CARGO_DOORS, type CargoDoors } from '../simulation/cargo-doors';
import { pfwBounds, pfwTrackPose } from './pfw-vehicle';
import { turnObject } from './gpu/gpu-turn';
import { releaseHrmzResources } from './hrmz-resources';
import { VEHICLE_SELECTION_COLOR } from './vehicle-selection';
import { pfwMoving, movePfw } from './pfw-moving';
import { omkPalette } from './omk-paint';
import { stillPfw } from './pfw-spec';
type Entry = {
  object: Container;
  moving: ReturnType<typeof pfwMoving>;
  yaw: number;
  doors: string;
};
type Context = {
  materials: MaterialPalette;
  wheels: WheelPhases;
  entries: Map<string, Entry>;
};
export function createWorldPfw(
  materials: MaterialPalette,
  wheels: WheelPhases,
) {
  const context: Context = { materials, wheels, entries: new Map() };
  return {
    place: (
      pool: DisplayPool<Container>,
      v: Vehicle,
      selected: boolean,
      s: GameState,
    ) => place(context, pool, v, selected, s),
    update: (
      s: GameState,
      _seconds: number,
      doors = new Map<string, CargoDoors>(),
    ) => tick(context, s, doors),
  };
}
function place(
  context: Context,
  pool: DisplayPool<Container>,
  v: Vehicle,
  selected: boolean,
  s: GameState,
) {
  const { entries, materials, wheels } = context;
  const object = pool.take(v.id, `pfw:${v.load > 0}`, () => {
    const e = build(v, materials);
    entries.set(v.id, e);
    return e.object;
  });
  const pose = pfwTrackPose(s, v),
    e = entries.get(v.id)!;
  object.position.set(pose.x, pose.y);
  turnObject(object, pose.angle, {
    label: 'pfw-selection',
    draw: (a) => selection(v, a),
  });
  e.yaw = pose.angle;
  movePfw(e.moving, e.yaw, wheels.phase(v.id));
  object.getChildByLabel('pfw-selection')!.visible = selected;
}
function tick(context: Context, s: GameState, doors: Map<string, CargoDoors>) {
  let changed = false;
  for (const [id, e] of context.entries)
    if (e.object.destroyed || !s.vehicles[id]) context.entries.delete(id);
    else
      changed =
        movePfw(e.moving, e.yaw, context.wheels.phase(id)) ||
        swing(e, doors.get(id) ?? CLOSED_CARGO_DOORS) ||
        changed;
  return changed;
}
function build(v: Vehicle, materials: MaterialPalette): Entry {
  const object = createPfw(v.load > 0, materials, 0, false, stillPfw(), true);
  const moving = pfwMoving(object, omkPalette(materials));
  object.addChild(selection(v, 0));
  return { object: releaseHrmzResources(object), moving, yaw: 0, doors: '0:0' };
}
function selection(v: Vehicle, angle: number) {
  const b = pfwBounds(v.length, angle);
  return new Graphics({ label: 'pfw-selection' })
    .roundRect(
      b.left - 0.1,
      b.top - 0.1,
      b.right - b.left + 0.2,
      b.bottom - b.top + 0.2,
      0.15,
    )
    .stroke({ color: VEHICLE_SELECTION_COLOR, width: 0.2 });
}
function swing(e: Entry, doors: CargoDoors) {
  const key = `${doors.door}:${doors.doorSide}`;
  if (e.doors === key) return false;
  e.doors = key;
  updatePfw(e.object, { ...doors, hatch: 1 });
  return true;
}
