import { gpuActive } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';
import { VEHICLE_SELECTION_COLOR } from './vehicle-selection';
import { Container, Graphics } from 'pixi.js';
import type { GameState, Vehicle } from '../shared/types';
import type { DisplayPool } from './display-pool';
import type { MaterialPalette } from './coal-materials';
import { createG10 } from './g10-drawing';
import { updateG10Motion } from './g10-animation';
import { g10Direction, g10VehicleBounds } from './g10-vehicle-layout';
import type { VehiclePose } from './vehicle-layout';
import type { WheelPhases } from './wheel-motion';

type Entry = {
  object: Container;
  door: number;
  vehicleId: string;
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
    const object = pool.take(v.id, `g10:${v.brakeCab}:${angle}`, () =>
      buildG10(v, selected, angle, materials, entries, wheels),
    );
    object.position.set(pose.x, pose.y);
    if (gpu)
      turnObject(object, pose.angle, {
        label: 'g10-selection',
        draw: (a) => g10Selection(v, a),
      });
    showMarker(object, selected);
  };
  return {
    place,
    update: (s: GameState, seconds: number) =>
      tickG10(entries, s, seconds, wheels),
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
  const object = createG10(v.brakeCab ? 'closed' : 'plain', materials, angle),
    old = entries.get(v.id);
  uncacheG10(object);
  const marker = g10Selection(v, angle);
  marker.label = 'g10-selection';
  marker.visible = selected;
  object.addChild(marker);
  updateG10Motion(object, {
    door: old?.door ?? 0,
    wheelAngle: wheels.phase(v.id),
  });
  entries.set(v.id, {
    object,
    door: old?.door ?? 0,
    vehicleId: v.id,
  });
  return object;
}
function tickG10(
  entries: Map<string, Entry>,
  s: GameState,
  seconds: number,
  wheels: WheelPhases,
) {
  let changed = false;
  for (const [id, e] of entries) {
    const v = s.vehicles[id];
    if (e.object.destroyed || !v) {
      entries.delete(id);
      continue;
    }
    const door = doorTarget(s, id, e.door, seconds);
    if (door === e.door && !wheels.moved(id)) continue;
    e.door = door;
    updateG10Motion(e.object, { door, wheelAngle: wheels.phase(id) });
    changed = true;
  }
  return changed;
}
function doorTarget(s: GameState, id: string, door: number, seconds: number) {
  const c = s.consists.find((c) => c.vehicleIds.includes(id)),
    working =
      c?.speed === 0 &&
      s.orders.some((o) => o.vehicleId === id && o.phase === 'working');
  if (c?.speed) return 0;
  const step = s.paused ? 0 : (Math.min(0.1, seconds) * s.speed) / 3;
  return approach(door, working ? 1 : 0, step);
}
const approach = (value: number, target: number, step: number) =>
  value < target
    ? Math.min(target, value + step)
    : Math.max(target, value - step);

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
