import { Container, Graphics } from 'pixi.js';
import type { GameState, Vehicle } from '../shared/types';
import type { MaterialPalette } from './coal-materials';
import type { DisplayPool } from './display-pool';
import type { VehiclePose } from './vehicle-layout';
import type { WheelPhases } from './wheel-motion';
import { gpuActive } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';
import { createOmmk } from './ommk-drawing';
import { updateOmmkMotion } from './ommk-motion';
import { ommkVehicleVariant, ommkVehicleBounds } from './ommk-vehicle';
import { omkFill } from './omk-vehicle-layout';
import { VEHICLE_SELECTION_COLOR } from './vehicle-selection';
export function createWorldOmmk(
  materials: MaterialPalette,
  wheels: WheelPhases,
) {
  const entries = new Map<string, Container>();
  return {
    place(
      pool: DisplayPool<Container>,
      v: Vehicle,
      selected: boolean,
      pose: VehiclePose,
    ) {
      const angle = gpuActive() ? 0 : pose.angle,
        variant = ommkVehicleVariant(v);
      const object = pool.take(
        v.id,
        `ommk:${v.administration}:${variant}:${omkFill(v)}:${angle}`,
        () => build(v, angle, materials, entries, wheels),
      );
      object.position.set(pose.x, pose.y);
      if (gpuActive())
        turnObject(object, pose.angle, {
          label: 'ommk-selection',
          draw: (a) => selection(v, a),
        });
      object.getChildByLabel('ommk-selection')!.visible = selected;
    },
    update: (s: GameState) => update(entries, s, wheels),
  };
}
function update(
  entries: Map<string, Container>,
  s: GameState,
  wheels: WheelPhases,
) {
  let changed = false;
  for (const [id, car] of entries) {
    if (!s.vehicles[id] || car.destroyed) {
      entries.delete(id);
      continue;
    }
    if (!wheels.moved(id)) continue;
    updateOmmkMotion(car, { door: 0, lower: 0, wheelAngle: wheels.phase(id) });
    changed = true;
  }
  return changed;
}
function selection(v: Vehicle, angle: number) {
  const b = ommkVehicleBounds(v, angle);
  return new Graphics({ label: 'ommk-selection' })
    .roundRect(
      b.left - 0.1,
      b.top - 0.1,
      b.right - b.left + 0.2,
      b.bottom - b.top + 0.2,
      0.15,
    )
    .stroke({ color: VEHICLE_SELECTION_COLOR, width: 0.3 });
}

function build(
  v: Vehicle,
  angle: number,
  materials: MaterialPalette,
  entries: Map<string, Container>,
  wheels: WheelPhases,
) {
  const car = createOmmk(
    ommkVehicleVariant(v),
    materials,
    angle,
    false,
    omkFill(v),
    v.administration,
  );
  car.addChild(selection(v, angle));
  entries.set(v.id, car);
  updateOmmkMotion(car, { door: 0, lower: 0, wheelAngle: wheels.phase(v.id) });
  return car;
}
