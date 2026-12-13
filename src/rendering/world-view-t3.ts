import { updateWorkshop } from './workshop-animation';
import { publishGearPhase } from './gear-phase';
import { plateKey, seatLoco } from './loco-plate-lettering';
import { gpuActive } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';
import { Graphics } from 'pixi.js';
import type { Container } from 'pixi.js';
import type { GameState, Vehicle } from '../shared/types';
import type { MaterialPalette } from './coal-materials';
import type { DisplayPool } from './display-pool';
import type { VehiclePose } from './vehicle-layout';
import { createT3 } from './t3-drawing';
import { updateT3Drive } from './t3-drive-animation';
import { updateT3Hatches } from './t3-hatch-animation';
import { t3VehicleBounds } from './t3-vehicle';
import { g10Direction } from './g10-vehicle-layout';
import { VEHICLE_SELECTION_COLOR } from './vehicle-selection';
import { initialT3Motion, t3GameMotion } from './t3-game-motion';
import type { T3GameMotion } from './t3-game-motion';
type Entry = { object: Container; motion: T3GameMotion; key: string };
export function createWorldT3(materials: MaterialPalette) {
  const entries = new Map<string, Entry>();
  return {
    place(
      pool: DisplayPool<Container>,
      v: Vehicle,
      selected: boolean,
      pose: VehiclePose,
    ) {
      const gpu = gpuActive(),
        angle = gpu ? 0 : g10Direction(pose.angle),
        object = pool.take(v.id, `t3:${angle}:${plateKey(v.number)}`, () => {
          const object = createT3(materials, angle, false, false, v.number),
            motion = entries.get(v.id)?.motion ?? initialT3Motion(v);
          object.addChild(selection(angle));
          entries.set(v.id, { object, motion, key: '' });
          return object;
        });
      seatLoco(object, pose, v.number);
      if (gpu)
        turnObject(object, pose.angle, {
          label: 't3-selection',
          draw: (a) => selection(a),
        });
      object.getChildByLabel('t3-selection')!.visible = selected;
    },
    update: (s: GameState) => animate(entries, s),
  };
}
function animate(entries: Map<string, Entry>, s: GameState) {
  let changed = false;
  for (const [id, e] of entries) {
    const v = s.vehicles[id];
    if (e.object.destroyed || !v) {
      entries.delete(id);
      continue;
    }
    if (updateWorkshop(e.object, s, v.id)) changed = true;
    const m = t3GameMotion(e.motion, v, s);
    e.motion = m;
    publishGearPhase(id, m.phase);
    const key = [Math.round((m.phase * 180) / Math.PI), m.coal, m.water].join(
      ':',
    );
    if (key === e.key) continue;
    e.key = key;
    updateT3Drive(e.object, m.phase);
    updateT3Hatches(e.object, { coal: m.coal, water: m.water });
    changed = true;
  }
  return changed;
}
function selection(angle: number) {
  const b = t3VehicleBounds(angle),
    marker = new Graphics()
      .roundRect(
        b.left - 0.1,
        b.top - 0.1,
        b.right - b.left + 0.2,
        b.bottom - b.top + 0.2,
        0.15,
      )
      .stroke({ color: VEHICLE_SELECTION_COLOR, width: 0.3 });
  marker.label = 't3-selection';
  return marker;
}
