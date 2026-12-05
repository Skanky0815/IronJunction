import { Graphics } from 'pixi.js';
import type { Container } from 'pixi.js';
import type { GameState, Vehicle } from '../shared/types';
import type { MaterialPalette } from './coal-materials';
import type { DisplayPool } from './display-pool';
import type { ArtworkPose } from './vehicle-art-layout';
import { gpuActive } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';
import {
  createAnimatedPwPost,
  orientPwPostMotion,
  updatePwPostMotion,
} from './pwpost-animation';
import { pwPostBounds } from './pwpost-vehicle';
import { VEHICLE_SELECTION_COLOR } from './vehicle-selection';
type Entry = { object: Container; phase: number; mileage: number };
export function createWorldPwPost(materials: MaterialPalette) {
  const entries = new Map<string, Entry>();
  return {
    place: (
      pool: DisplayPool<Container>,
      v: Vehicle,
      selected: boolean,
      pose: ArtworkPose,
    ) => place(materials, entries, pool, v, selected, pose),
    update: (s: GameState) => animate(entries, s),
  };
}
function animate(entries: Map<string, Entry>, s: GameState) {
  let changed = false;
  for (const [id, e] of entries) {
    const v = s.vehicles[id];
    if (!v || e.object.destroyed) {
      entries.delete(id);
      continue;
    }
    const distance = Math.max(0, v.mileage - e.mileage) * 1000;
    e.mileage = v.mileage;
    e.phase = (e.phase - (distance * v.facing) / 0.5) % (2 * Math.PI);
    changed =
      updatePwPostMotion(e.object, {
        door: 0,
        loaded: v.load > 0,
        wheelAngle: e.phase,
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
  materials: MaterialPalette,
  entries: Map<string, Entry>,
  pool: DisplayPool<Container>,
  v: Vehicle,
  selected: boolean,
  pose: ArtworkPose,
) {
  const gpu = gpuActive(),
    angle = gpu ? 0 : pose.angle;
  const car = pool.take(v.id, `pwpost:${angle}`, () =>
    build(materials, entries, v, angle),
  );
  car.position.set(pose.x, pose.y);
  if (gpu)
    turnObject(car, pose.angle, {
      label: 'pwpost-selection',
      draw: selection,
    });
  orientPwPostMotion(car, pose.angle);
  car.getChildByLabel('pwpost-selection')!.visible = selected;
  updatePwPostMotion(car, {
    door: 0,
    loaded: v.load > 0,
    wheelAngle: entries.get(v.id)!.phase,
  });
}
function build(
  materials: MaterialPalette,
  entries: Map<string, Entry>,
  v: Vehicle,
  angle: number,
) {
  const object = createAnimatedPwPost(materials, angle);
  object.addChild(selection(angle));
  entries.set(v.id, {
    object,
    phase: entries.get(v.id)?.phase ?? 0,
    mileage: v.mileage,
  });
  return object;
}
