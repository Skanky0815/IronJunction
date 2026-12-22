import { coveredLoad } from './covered-cargo';
import { Graphics, type Container } from './scene';
import type { GameState, Vehicle } from '../shared/types';
import type { DisplayPool } from './display-pool';
import type { MaterialPalette } from './coal-materials';
import type { WheelPhases } from './wheel-motion';
import { createIic13 } from './iic13-drawing';
import { iic13Bounds, iic13TrackPose } from './iic13-vehicle';
import { turnObject } from './gpu/gpu-turn';
import { releaseHrmzResources } from './hrmz-resources';
import { VEHICLE_SELECTION_COLOR } from './vehicle-selection';
import { iic13Moving, moveIic13 } from './iic13-moving';
import { omkPalette } from './omk-paint';
import { stillIic13 } from './iic13-spec';
import { CLOSED_CARGO_DOORS, type CargoDoors } from '../simulation/cargo-doors';
type Entry = {
  object: Container;
  moving: ReturnType<typeof iic13Moving>;
  yaw: number;
};
type Context = {
  materials: MaterialPalette;
  wheels: WheelPhases;
  entries: Map<string, Entry>;
};
export function createWorldIic13(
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
  const object = pool.take(v.id, `iic13:${coveredLoad(v)}`, () => {
    const e = build(v, materials);
    entries.set(v.id, e);
    return e.object;
  });
  const pose = iic13TrackPose(s, v),
    e = entries.get(v.id)!;
  object.position.set(pose.x, pose.y);
  turnObject(object, pose.angle, {
    label: 'iic13-selection',
    draw: (a) => selection(v, a),
  });
  e.yaw = pose.angle;
  moveIic13(e.moving, e.yaw, wheels.phase(v.id), {
    door: e.moving.door || 0,
    doorSide: e.moving.side || 0,
  });
  object.getChildByLabel('iic13-selection')!.visible = selected;
}
function tick(context: Context, s: GameState, doors: Map<string, CargoDoors>) {
  let changed = false;
  for (const [id, e] of context.entries)
    if (e.object.destroyed || !s.vehicles[id]) context.entries.delete(id);
    else
      changed =
        moveIic13(
          e.moving,
          e.yaw,
          context.wheels.phase(id),
          doors.get(id) ?? CLOSED_CARGO_DOORS,
        ) || changed;
  return changed;
}
function build(v: Vehicle, materials: MaterialPalette): Entry {
  const object = createIic13(
    coveredLoad(v),
    materials,
    0,
    false,
    stillIic13(),
    true,
  );
  const moving = iic13Moving(object, omkPalette(materials));
  object.addChild(selection(v, 0));
  return { object: releaseHrmzResources(object), moving, yaw: 0 };
}
function selection(v: Vehicle, angle: number) {
  const b = iic13Bounds(v.length, angle);
  return new Graphics({ label: 'iic13-selection' })
    .roundRect(
      b.left - 0.1,
      b.top - 0.1,
      b.right - b.left + 0.2,
      b.bottom - b.top + 0.2,
      0.15,
    )
    .stroke({ color: VEHICLE_SELECTION_COLOR, width: 0.2 });
}
