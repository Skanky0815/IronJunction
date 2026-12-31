import { Container, Graphics } from './scene';
import {
  CLOSED_CARGO_DOORS,
  cargoDoorStates,
  type CargoDoors,
} from '../simulation/cargo-doors';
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
      const angle = gpuActive() ? 0 : pose.angle;
      const object = pool.take(
        v.id,
        `ommk:${v.administration}:${v.number}:${ommkVehicleVariant(v)}:${omkFill(v)}:${angle}`,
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
    update: (s: GameState, _seconds: number, doors = cargoDoorStates(s)) =>
      update(entries, s, wheels, doors),
  };
}
function update(
  entries: Map<string, Container>,
  s: GameState,
  wheels: WheelPhases,
  doors: Map<string, CargoDoors>,
) {
  let changed = false;
  for (const [id, car] of entries) {
    if (!s.vehicles[id] || car.destroyed) {
      entries.delete(id);
      continue;
    }
    const current = doors.get(id) ?? CLOSED_CARGO_DOORS;
    changed =
      updateOmmkMotion(car, {
        ...current,
        lower: current.door,
        wheelAngle: wheels.phase(id),
      }) || changed;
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
    v.number,
  );
  car.addChild(selection(v, angle));
  entries.set(v.id, car);
  updateOmmkMotion(car, { door: 0, lower: 0, wheelAngle: wheels.phase(v.id) });
  return car;
}
