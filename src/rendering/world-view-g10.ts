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
import type { ArtworkPose } from './vehicle-art-layout';

type Entry = {
  object: Container;
  door: number;
  phase: number;
  last: number;
  vehicleId: string;
};
export type G10Scene = ReturnType<typeof createWorldG10>;
export function createWorldG10(materials: MaterialPalette) {
  const entries = new Map<string, Entry>();
  const place = (
    pool: DisplayPool<Container>,
    v: Vehicle,
    selected: boolean,
    pose: ArtworkPose,
  ) => {
    const gpu = gpuActive(),
      angle = gpu ? 0 : g10Direction(pose.angle),
      key = `g10:${v.brakeCab}:${angle}`;
    const object = pool.take(v.id, key, () =>
      buildG10(v, selected, angle, materials, entries),
    );
    object.position.set(pose.x, pose.y);
    if (gpu)
      turnObject(object, pose.angle, {
        label: 'g10-selection',
        draw: (a) => g10Selection(v, a),
      });
    const marker = object.getChildByLabel('g10-selection');
    if (marker) marker.visible = selected;
  };
  return {
    place,
    update: (s: GameState, seconds: number) => tickG10(entries, s, seconds),
  };
}
function buildG10(
  v: Vehicle,
  selected: boolean,
  angle: number,
  materials: MaterialPalette,
  entries: Map<string, Entry>,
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
    wheelAngle: old?.phase ?? 0,
  });
  entries.set(v.id, {
    object,
    door: old?.door ?? 0,
    phase: old?.phase ?? 0,
    last: v.mileage,
    vehicleId: v.id,
  });
  return object;
}
function tickG10(entries: Map<string, Entry>, s: GameState, seconds: number) {
  let changed = false;
  for (const [id, e] of entries) {
    const v = s.vehicles[id];
    if (e.object.destroyed || !v) {
      entries.delete(id);
      continue;
    }
    const c = s.consists.find((c) => c.vehicleIds.includes(id)),
      working =
        c?.speed === 0 &&
        s.orders.some((o) => o.vehicleId === id && o.phase === 'working');
    const door = c?.speed
      ? 0
      : approach(
          e.door,
          working ? 1 : 0,
          s.paused ? 0 : (Math.min(0.1, seconds) * s.speed) / 3,
        );
    const distance = Math.max(0, v.mileage - e.last) * 1000;
    e.last = v.mileage;
    if (door === e.door && distance === 0) continue;
    e.door = door;
    e.phase -= (distance / 0.5) * v.facing;
    updateG10Motion(e.object, { door: e.door, wheelAngle: e.phase });
    changed = true;
  }
  return changed;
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
