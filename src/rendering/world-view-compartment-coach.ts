import { Graphics } from 'pixi.js';
import type { Container } from 'pixi.js';
import type { Vehicle } from '../shared/types';
import type { MaterialPalette } from './coal-materials';
import type { DisplayPool } from './display-pool';
import type { ArtworkPose } from './vehicle-art-layout';
import { createCompartmentCoach } from './compartment-coach-drawing';
import {
  coachVehicleLivery,
  coachVehicleBounds,
} from './compartment-coach-vehicle';
import { g10Direction } from './g10-vehicle-layout';
import { VEHICLE_SELECTION_COLOR } from './vehicle-selection';

export function createWorldCompartmentCoaches(materials: MaterialPalette) {
  return {
    place(
      pool: DisplayPool<Container>,
      v: Vehicle,
      selected: boolean,
      pose: ArtworkPose,
    ) {
      const angle = g10Direction(pose.angle),
        variant = coachVehicleLivery(v);
      const car = pool.take(
        v.id,
        `coach:${variant}:${angle}:${v.length}`,
        () => {
          const object = createCompartmentCoach(
            variant,
            materials,
            angle,
            false,
            v.length,
          );
          object.addChild(selection(angle, v.length));
          return object;
        },
      );
      car.position.set(pose.x, pose.y);
      car.getChildByLabel('coach-selection')!.visible = selected;
    },
  };
}
function selection(angle: number, length: number) {
  const b = coachVehicleBounds(angle, length);
  const marker = new Graphics()
    .roundRect(
      b.left - 0.1,
      b.top - 0.1,
      b.right - b.left + 0.2,
      b.bottom - b.top + 0.2,
      0.15,
    )
    .stroke({ color: VEHICLE_SELECTION_COLOR, width: 0.3 });
  marker.label = 'coach-selection';
  return marker;
}
