import { gpuActive } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';
import { Container, Graphics } from 'pixi.js';
import type { GameState, Vehicle } from '../shared/types';
import type { MaterialPalette } from './coal-materials';
import type { DisplayPool } from './display-pool';
import type { ArtworkPose } from './vehicle-art-layout';
import { createOmk } from './omk-drawing';
import { updateOmkMotion } from './omk-motion';
import {
  omkFill,
  omkVehicleBounds,
  omkVehicleVariant,
} from './omk-vehicle-layout';
import { g10Direction } from './g10-vehicle-layout';
import { VEHICLE_SELECTION_COLOR } from './vehicle-selection';

type Entry = { object: Container; phase: number; last: number };
export function createWorldOmk(materials: MaterialPalette) {
  const entries = new Map<string, Entry>();
  return {
    place(
      pool: DisplayPool<Container>,
      v: Vehicle,
      selected: boolean,
      pose: ArtworkPose,
    ) {
      const gpu = gpuActive(),
        angle = gpu ? 0 : g10Direction(pose.angle);
      const key = `omk:${v.brakeCab}:${v.length}:${omkVehicleVariant(v)}:${omkFill(v)}:${angle}`;
      const object = pool.take(v.id, key, () =>
        build(v, angle, materials, entries),
      );
      object.position.set(pose.x, pose.y);
      if (gpu)
        turnObject(object, pose.angle, {
          label: 'omk-selection',
          draw: (a) => selection(v, a),
        });
      object.getChildByLabel('omk-selection')!.visible = selected;
    },
    update: (s: GameState) => tick(entries, s),
  };
}
function build(
  v: Vehicle,
  angle: number,
  materials: MaterialPalette,
  entries: Map<string, Entry>,
) {
  const phase = entries.get(v.id)?.phase ?? 0;
  const object = createOmk(
    omkVehicleVariant(v),
    materials,
    angle,
    false,
    omkFill(v),
  );
  object.addChild(selection(v, angle));
  updateOmkMotion(object, { door: 0, wheelAngle: phase });
  entries.set(v.id, { object, phase, last: v.mileage });
  return object;
}
function tick(entries: Map<string, Entry>, s: GameState) {
  let changed = false;
  for (const [id, e] of entries) {
    const v = s.vehicles[id];
    if (!v || e.object.destroyed) {
      entries.delete(id);
      continue;
    }
    const distance = Math.max(0, v.mileage - e.last) * 1000;
    e.last = v.mileage;
    if (!distance) continue;
    e.phase -= (distance / 0.5) * v.facing;
    updateOmkMotion(e.object, { door: 0, wheelAngle: e.phase });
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
