import { coveredLoad } from './covered-cargo';
import { Graphics, type Container } from 'pixi.js';
import type { GameState, Vehicle } from '../shared/types';
import type { DisplayPool } from './display-pool';
import type { MaterialPalette } from './coal-materials';
import type { WheelPhases } from './wheel-motion';
import { createGml } from './gml-drawing';
import { gmlBounds, gmlTrackPose } from './gml-vehicle';
import { turnObject } from './gpu/gpu-turn';
import { releaseHrmzResources } from './hrmz-resources';
import { VEHICLE_SELECTION_COLOR } from './vehicle-selection';
import { gmlMoving, moveGml } from './gml-moving';
import { omkPalette } from './omk-paint';
import { stillGml } from './gml-spec';
import { CLOSED_CARGO_DOORS, type CargoDoors } from '../simulation/cargo-doors';
type Entry = {
  object: Container;
  moving: ReturnType<typeof gmlMoving>;
  yaw: number;
};
type Context = {
  materials: MaterialPalette;
  wheels: WheelPhases;
  entries: Map<string, Entry>;
};
export function createWorldGml(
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
  const key = `gml:${v.administration}:${v.brakeCab}:${coveredLoad(v)}`;
  const object = pool.take(v.id, key, () => {
    const e = build(v, materials);
    entries.set(v.id, e);
    return e.object;
  });
  const pose = gmlTrackPose(s, v),
    e = entries.get(v.id)!;
  object.position.set(pose.x, pose.y);
  turnObject(object, pose.angle, {
    label: 'gml-selection',
    draw: (a) => selection(v, a),
  });
  e.yaw = pose.angle;
  moveGml(e.moving, e.yaw, wheels.phase(v.id), {
    door: e.moving.door || 0,
    doorSide: e.moving.side || 0,
  });
  object.getChildByLabel('gml-selection')!.visible = selected;
}
function tick(context: Context, s: GameState, doors: Map<string, CargoDoors>) {
  let changed = false;
  for (const [id, e] of context.entries)
    if (e.object.destroyed || !s.vehicles[id]) context.entries.delete(id);
    else
      changed =
        moveGml(
          e.moving,
          e.yaw,
          context.wheels.phase(id),
          doors.get(id) ?? CLOSED_CARGO_DOORS,
        ) || changed;
  return changed;
}
function build(v: Vehicle, materials: MaterialPalette): Entry {
  const object = createGml(
    v.brakeCab,
    coveredLoad(v),
    materials,
    0,
    false,
    stillGml(),
    true,
    v.administration,
  );
  const moving = gmlMoving(object, v.brakeCab, omkPalette(materials));
  object.addChild(selection(v, 0));
  return { object: releaseHrmzResources(object), moving, yaw: 0 };
}
function selection(v: Vehicle, angle: number) {
  const b = gmlBounds(v.length, angle);
  return new Graphics({ label: 'gml-selection' })
    .roundRect(
      b.left - 0.1,
      b.top - 0.1,
      b.right - b.left + 0.2,
      b.bottom - b.top + 0.2,
      0.15,
    )
    .stroke({ color: VEHICLE_SELECTION_COLOR, width: 0.2 });
}
