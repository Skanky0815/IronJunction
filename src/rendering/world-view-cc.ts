import { coachPlatformDoors } from './compartment-coach-platform';
import type { ArtworkPose } from './vehicle-art-layout';
import { Graphics } from 'pixi.js';
import type { Container } from 'pixi.js';
import type { GameState, Vehicle } from '../shared/types';
import type { MaterialPalette } from './coal-materials';
import type { DisplayPool } from './display-pool';
import { createCc, updateCcMotion, placeCcTrackBogies } from './cc-drawing';
import { ccVehicleVariant } from './cc-vehicle';
import { ccTrackPose } from './cc-track-pose';
import { coachVehicleBounds } from './compartment-coach-vehicle';
import { gpuActive } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';
import { g10Direction } from './g10-vehicle-layout';
import { VEHICLE_SELECTION_COLOR } from './vehicle-selection';
type Entry = {
  object: Container;
  pose: ArtworkPose;
  mileage: number;
  phase: number;
};
export function createWorldCc(materials: MaterialPalette) {
  const entries = new Map<string, Entry>();
  return {
    place(
      pool: DisplayPool<Container>,
      v: Vehicle,
      selected: boolean,
      s: GameState,
    ) {
      const pose = ccTrackPose(s, v),
        gpu = gpuActive();
      const angle = gpu ? 0 : g10Direction(pose.angle),
        variant = ccVehicleVariant(v);
      const object = pool.take(v.id, `cc:${variant}:${angle}`, () =>
        buildCc(v, pose, angle, materials, entries),
      );
      entries.get(v.id)!.pose = { ...pose, id: v.id, offstage: false };
      object.position.set(pose.x, pose.y);
      if (gpu)
        turnObject(object, pose.angle, {
          label: 'cc-selection',
          draw: (a) => selection(a, v.length),
        });
      placeCcTrackBogies(object, pose);
      object.getChildByLabel('cc-selection')!.visible = selected;
    },
    update: (s: GameState) => updateEntries(entries, s),
  };
}
function selection(angle: number, length: number) {
  const b = coachVehicleBounds(angle, length);
  return new Graphics({ label: 'cc-selection' })
    .roundRect(
      b.left - 0.1,
      b.top - 0.1,
      b.right - b.left + 0.2,
      b.bottom - b.top + 0.2,
      0.15,
    )
    .stroke({ color: VEHICLE_SELECTION_COLOR, width: 0.3 });
}

function updateEntries(entries: Map<string, Entry>, s: GameState) {
  let changed = false;
  for (const [id, e] of entries) {
    const v = s.vehicles[id];
    if (!v || e.object.destroyed) {
      entries.delete(id);
      continue;
    }
    const distance = Math.max(0, v.mileage - e.mileage) * 1000;
    e.mileage = v.mileage;
    if (!s.paused)
      e.phase = (e.phase - (distance * v.facing) / 0.5) % (Math.PI * 2);
    changed =
      updateCcMotion(e.object, {
        ...coachPlatformDoors(s, e.pose),
        wheelAngle: e.phase,
      }) || changed;
  }
  return changed;
}

function buildCc(
  v: Vehicle,
  pose: ReturnType<typeof ccTrackPose>,
  angle: number,
  materials: MaterialPalette,
  entries: Map<string, Entry>,
) {
  const car = createCc(ccVehicleVariant(v), materials, angle);
  car.addChild(selection(angle, v.length));
  entries.set(v.id, {
    object: car,
    pose: { ...pose, id: v.id, offstage: false },
    mileage: v.mileage,
    phase: entries.get(v.id)?.phase ?? 0,
  });
  return car;
}
