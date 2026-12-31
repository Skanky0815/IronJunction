import { regionOf } from '../shared/t3-regional';
import { withDetail } from './modular/shape-detail';
import { updateWorkshop } from './workshop-animation';
import { publishGearPhase } from './gear-phase';
import { plateKey, seatLoco } from './loco-plate-lettering';
import { gpuActive } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';
import { Graphics } from './scene';
import type { Container } from './scene';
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
function make(
  entries: Map<string, Entry>,
  materials: MaterialPalette,
  v: Vehicle,
  driven: boolean,
  angle: number,
) {
  const object = withDetail(driven ? undefined : 'vehicle', () =>
    createT3(materials, angle, false, false, v.number, regionOf(v.model)),
  );
  const motion = entries.get(v.id)?.motion ?? initialT3Motion(v);
  object.addChild(selection(angle, v.length));
  entries.set(v.id, { object, motion, key: '' });
  return object;
}
export function createWorldT3(materials: MaterialPalette) {
  const entries = new Map<string, Entry>();
  return {
    place(
      pool: DisplayPool<Container>,
      v: Vehicle,
      selected: boolean,
      pose: VehiclePose,
      s?: GameState,
    ) {
      const driven = !!s?.consists.some((c) => c.cab?.locomotiveId === v.id),
        gpu = gpuActive(),
        angle = gpu ? 0 : g10Direction(pose.angle),
        object = pool.take(
          v.id,
          `t3:${v.model}:${driven}:${angle}:${regionOf(v.model) ? v.number : plateKey(v.number)}`,
          () => make(entries, materials, v, driven, angle),
        );
      seatLoco(object, pose, v.number);
      if (gpu)
        turnObject(object, pose.angle, {
          label: 't3-selection',
          draw: (a) => selection(a, v.length),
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
    const key = [
      Math.round((m.phase * 180) / Math.PI),
      m.coal,
      m.water,
      m.sand,
    ].join(':');
    if (key === e.key) continue;
    e.key = key;
    updateT3Drive(e.object, m.phase);
    updateT3Hatches(e.object, m);
    changed = true;
  }
  return changed;
}
function selection(angle: number, length: number) {
  const b = t3VehicleBounds(angle, length),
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
