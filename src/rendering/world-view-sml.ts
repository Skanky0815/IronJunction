import { updateSmlMotion } from './sml-motion';
import type { GameState } from '../shared/types';
import { Container, Graphics } from 'pixi.js';
import type { DisplayPool } from './display-pool';
import type { MaterialPalette } from './coal-materials';
import type { Vehicle } from '../shared/types';
import type { VehiclePose } from './vehicle-layout';
import { gpuActive } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';
import { createSml } from './sml-drawing';
import { smlLoad, smlBounds } from './sml-vehicle';
import { g10Direction } from './g10-vehicle-layout';
import { VEHICLE_SELECTION_COLOR } from './vehicle-selection';
import type { WheelPhases } from './wheel-motion';

type Entry = { object: Container };

export function createWorldSml(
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
      const object = pool.take(
        v.id,
        `sml:${v.administration}:${v.brakeCab}:${smlLoad(v)}:${angle}`,
        () => buildSml(v, angle, materials, entries, wheels),
      );
      object.position.set(pose.x, pose.y);
      if (gpu)
        turnObject(object, pose.angle, {
          label: 'sml-selection',
          draw: (a) => selection(v, a),
        });
      object.getChildByLabel('sml-selection')!.visible = selected;
    },
    update: (s: GameState) => tickSml(entries, s, wheels),
  };
}

function buildSml(
  v: Vehicle,
  angle: number,
  materials: MaterialPalette,
  entries: Map<string, Entry>,
  wheels: WheelPhases,
) {
  const car = createSml(
    v.brakeCab,
    smlLoad(v),
    materials,
    angle,
    false,
    v.administration,
  );
  updateSmlMotion(car, wheels.phase(v.id));
  entries.set(v.id, { object: car });
  car.addChild(selection(v, angle));
  return car;
}

function tickSml(
  entries: Map<string, Entry>,
  s: GameState,
  wheels: WheelPhases,
) {
  let changed = false;
  for (const [id, e] of entries) {
    const v = s.vehicles[id];
    if (!v || e.object.destroyed) {
      entries.delete(id);
      continue;
    }
    if (!wheels.moved(id)) continue;
    changed = updateSmlMotion(e.object, wheels.phase(id)) || changed;
  }
  return changed;
}

function selection(v: Vehicle, angle: number) {
  const b = smlBounds(v.length, v.brakeCab, angle);
  const g = new Graphics({ label: 'sml-selection' });
  return g
    .roundRect(
      b.left - 0.1,
      b.top - 0.1,
      b.right - b.left + 0.2,
      b.bottom - b.top + 0.2,
      0.15,
    )
    .stroke({ color: VEHICLE_SELECTION_COLOR, width: 0.3 });
}
