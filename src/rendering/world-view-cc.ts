import { coachPlatformDoors } from './compartment-coach-platform';
import type { VehiclePose } from './vehicle-layout';
import { Graphics } from './scene';
import type { Container } from './scene';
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
import type { WheelPhases } from './wheel-motion';
type Entry = {
  object: Container;
  pose: VehiclePose;
};
export function createWorldCc(materials: MaterialPalette, wheels: WheelPhases) {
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
      const object = pool.take(v.id, `cc:${variant}:${angle}:${v.number}`, () =>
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
    update: (s: GameState) => updateEntries(entries, s, wheels),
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

function updateEntries(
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
    changed =
      updateCcMotion(e.object, {
        ...coachPlatformDoors(s, e.pose),
        wheelAngle: wheels.phase(id),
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
  const car = createCc(
    ccVehicleVariant(v),
    materials,
    angle,
    false,
    false,
    v.number,
  );
  car.addChild(selection(angle, v.length));
  entries.set(v.id, {
    object: car,
    pose: { ...pose, id: v.id, offstage: false },
  });
  return car;
}
