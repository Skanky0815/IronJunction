import { schwerinModels } from '../shared/schwerin';
import { renderVehiclePoses as vehiclePoses } from './render-vehicle-poses';
import { gpuActive } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';
import { Graphics } from './scene';
import type { Container } from './scene';
import type { GameState, Vehicle } from '../shared/types';
import type { MaterialPalette } from './coal-materials';
import type { DisplayPool } from './display-pool';
import type { VehiclePose } from './vehicle-layout';
import { createPw3 } from './pw3-drawing';
import { updatePw3Motion } from './pw3-animation';
import { pw3VehicleBounds } from './pw3-vehicle';
import { g10Direction } from './g10-vehicle-layout';
import { VEHICLE_SELECTION_COLOR } from './vehicle-selection';
import {
  platformDoorOpening,
  platformDoorSide,
} from './compartment-coach-platform';
import type { WheelPhases } from './wheel-motion';

type Entry = { object: Container; door: number; side?: 1 | -1 };
const PW3_MARKER = {
  label: 'pw3-selection',
  draw: (a: number) => selection(a),
};
export function createWorldPw3(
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
      const car = pool.take(v.id, `pw3:${angle}`, () =>
        build(materials, entries, v, angle),
      );
      car.position.set(pose.x, pose.y);
      if (gpu) turnObject(car, pose.angle, PW3_MARKER);
      car.getChildByLabel('pw3-selection')!.visible = selected;
      updatePw3Motion(car, motion(entries.get(v.id)!, v, wheels));
    },
    update: (s: GameState) => animate(entries, s, wheels),
  };
}
const motion = (e: Entry, v: Vehicle, wheels: WheelPhases) => ({
  door: e.door,
  loaded: v.load > 0,
  wheelAngle: wheels.phase(v.id),
  side: e.side,
});
function build(
  materials: MaterialPalette,
  entries: Map<string, Entry>,
  v: Vehicle,
  angle: number,
) {
  const object = createPw3(
    materials,
    angle,
    false,
    v.model === schwerinModels.mffepw3 ? v.number : undefined,
  );
  object.addChild(selection(angle));
  const old = entries.get(v.id);
  entries.set(v.id, { object, door: old?.door ?? 0, side: old?.side });
  return object;
}
function animate(
  entries: Map<string, Entry>,
  s: GameState,
  wheels: WheelPhases,
) {
  let changed = false;
  for (const [id, e] of entries) {
    const v = s.vehicles[id];
    if (e.object.destroyed || !v) {
      entries.delete(id);
      continue;
    }
    const c = s.consists.find((c) => c.vehicleIds.includes(id));
    const opening = platformDoorOpening(s, c?.id);
    if (opening > 0 && e.door === 0) e.side = platformSide(s, id);
    const door = e.side ? opening : 0;
    if (door === e.door && !wheels.moved(id)) continue;
    e.door = door;
    updatePw3Motion(e.object, motion(e, v, wheels));
    changed = true;
  }
  return changed;
}
function selection(angle: number) {
  const b = pw3VehicleBounds(angle);
  const marker = new Graphics()
    .roundRect(
      b.left - 0.1,
      b.top - 0.1,
      b.right - b.left + 0.2,
      b.bottom - b.top + 0.2,
      0.15,
    )
    .stroke({ color: VEHICLE_SELECTION_COLOR, width: 0.3 });
  marker.label = 'pw3-selection';
  return marker;
}

function platformSide(s: GameState, id: string): 1 | -1 | undefined {
  const pose = vehiclePoses(s).find((p) => p.id === id);
  const side = pose && platformDoorSide(s, pose);
  return side === 1 || side === -1 ? side : undefined;
}
