import { T161_EL } from '../shared/t161-geometry';
import { plateKey, seatLoco } from './loco-plate-lettering';
import { gpuActive } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';
import { Graphics } from './scene';
import type { Container } from './scene';
import {
  initialT11Motion,
  t11GameMotion,
  type T11GameMotion,
} from './t11-game-motion';
import { workshopTiming } from './workshop-animation';
import { T161 } from './t161-gear';
import type { GameState, Vehicle } from '../shared/types';
import type { MaterialPalette } from './coal-materials';
import type { DisplayPool } from './display-pool';
import type { VehiclePose } from './vehicle-layout';
import { createT161, updateT161 } from './t161-drawing';
import { t161VehicleBounds } from './t161-vehicle';
import { g10Direction } from './g10-vehicle-layout';
import { VEHICLE_SELECTION_COLOR } from './vehicle-selection';
type Entry = { object: Container; motion: T11GameMotion };
function advance(entries: Map<string, Entry>, state: GameState) {
  let changed = false;
  for (const [id, e] of entries) {
    const v = state.vehicles[id];
    if (!v || e.object.destroyed) {
      entries.delete(id);
      continue;
    }
    e.motion = t11GameMotion(e.motion, v, state, T161.radius);
    const timing = workshopTiming(state, v.id);
    changed =
      updateT161(e.object, e.motion.phase, e.motion, 0, timing) || changed;
  }
  return changed;
}
export function createWorldT161(materials: MaterialPalette) {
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
      const key = `t161:${v.model}:${angle}:${plateKey(v.number)}`;
      const object = pool.take(v.id, key, () => {
        const el = v.model === T161_EL.model;
        const loco = createT161(materials, angle, false, false, v.number, el);
        entries.set(v.id, {
          object: loco,
          motion: entries.get(v.id)?.motion ?? initialT11Motion(v),
        });
        loco.addChild(selection(angle));
        return loco;
      });
      seatLoco(object, pose, v.number);
      if (gpu) turnObject(object, pose.angle, marker);
      object.getChildByLabel('t161-selection')!.visible = selected;
    },
    update: (state: GameState) => advance(entries, state),
  };
}
const marker = { label: 't161-selection', draw: selection };
function selection(angle: number) {
  const b = t161VehicleBounds(angle),
    marker = new Graphics()
      .roundRect(
        b.left - 0.1,
        b.top - 0.1,
        b.right - b.left + 0.2,
        b.bottom - b.top + 0.2,
        0.15,
      )
      .stroke({ color: VEHICLE_SELECTION_COLOR, width: 0.3 });
  marker.label = 't161-selection';
  return marker;
}
