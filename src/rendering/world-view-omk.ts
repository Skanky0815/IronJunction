import { gpuActive } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';
import { Container, Graphics } from 'pixi.js';
import type { GameState, Vehicle } from '../shared/types';
import type { MaterialPalette } from './coal-materials';
import type { DisplayPool } from './display-pool';
import type { VehiclePose } from './vehicle-layout';
import { createOmk } from './omk-drawing';
import { updateOmkMotion } from './omk-motion';
import {
  omkFill,
  omkVehicleBounds,
  omkVehicleVariant,
} from './omk-vehicle-layout';
import { g10Direction } from './g10-vehicle-layout';
import { VEHICLE_SELECTION_COLOR } from './vehicle-selection';
import type { WheelPhases } from './wheel-motion';

type Entry = { object: Container };
export function createWorldOmk(
  materials: MaterialPalette,
  wheels: WheelPhases,
) {
  const entries = new Map<string, Entry>();
  return {
    place(
      pool: DisplayPool<Container>,
      v: Vehicle,
      selected: boolean,
      pose: VehiclePose,
    ) {
      const gpu = gpuActive(),
        angle = gpu ? 0 : g10Direction(pose.angle);
      const key = `omk:${v.brakeCab}:${v.length}:${omkVehicleVariant(v)}:${omkFill(v)}:${angle}`;
      const object = pool.take(v.id, key, () =>
        build(v, angle, materials, entries, wheels),
      );
      object.position.set(pose.x, pose.y);
      if (gpu)
        turnObject(object, pose.angle, {
          label: 'omk-selection',
          draw: (a) => selection(v, a),
        });
      object.getChildByLabel('omk-selection')!.visible = selected;
    },
    update: (s: GameState) => tick(entries, s, wheels),
  };
}
function build(
  v: Vehicle,
  angle: number,
  materials: MaterialPalette,
  entries: Map<string, Entry>,
  wheels: WheelPhases,
) {
  const phase = wheels.phase(v.id);
  const object = createOmk(
    omkVehicleVariant(v),
    materials,
    angle,
    false,
    omkFill(v),
  );
  object.addChild(selection(v, angle));
  updateOmkMotion(object, { door: 0, wheelAngle: phase });
  entries.set(v.id, { object });
  return object;
}
function tick(entries: Map<string, Entry>, s: GameState, wheels: WheelPhases) {
  let changed = false;
  for (const [id, e] of entries) {
    const v = s.vehicles[id];
    if (!v || e.object.destroyed) {
      entries.delete(id);
      continue;
    }
    if (!wheels.moved(id)) continue;
    updateOmkMotion(e.object, { door: 0, wheelAngle: wheels.phase(id) });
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
