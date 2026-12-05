import { smlWheelPhase } from './sml-wheel-phase';
import { updateSmlMotion } from './sml-motion';
import type { GameState } from '../shared/types';
import { Container, Graphics } from 'pixi.js';
import type { DisplayPool } from './display-pool';
import type { MaterialPalette } from './coal-materials';
import type { Vehicle } from '../shared/types';
import type { ArtworkPose } from './vehicle-art-layout';
import { gpuActive } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';
import { createSml } from './sml-drawing';
import { smlLoad, smlBounds } from './sml-vehicle';
import { g10Direction } from './g10-vehicle-layout';
import { VEHICLE_SELECTION_COLOR } from './vehicle-selection';

type Entry = { object: Container; phase: number; last: number };

export function createWorldSml(materials: MaterialPalette) {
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
      const object = pool.take(
        v.id,
        `sml:${v.brakeCab}:${smlLoad(v)}:${angle}`,
        () => buildSml(v, angle, materials, entries),
      );
      object.position.set(pose.x, pose.y);
      if (gpu)
        turnObject(object, pose.angle, {
          label: 'sml-selection',
          draw: (a) => selection(v, a),
        });
      object.getChildByLabel('sml-selection')!.visible = selected;
    },
    update: (s: GameState) => tickSml(entries, s),
  };
}

function buildSml(
  v: Vehicle,
  angle: number,
  materials: MaterialPalette,
  entries: Map<string, Entry>,
) {
  const car = createSml(v.brakeCab, smlLoad(v), materials, angle);
  const phase = entries.get(v.id)?.phase ?? 0;
  updateSmlMotion(car, phase);
  entries.set(v.id, { object: car, phase, last: v.mileage });
  car.addChild(selection(v, angle));
  return car;
}

function tickSml(entries: Map<string, Entry>, s: GameState) {
  let changed = false;
  for (const [id, e] of entries) {
    const v = s.vehicles[id];
    if (!v || e.object.destroyed) {
      entries.delete(id);
      continue;
    }
    const distance = Math.max(0, v.mileage - e.last) * 1000;
    e.last = v.mileage;
    if (s.paused || !distance) continue;
    e.phase = smlWheelPhase(e.phase, distance, v.facing);
    changed = updateSmlMotion(e.object, e.phase) || changed;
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
