import { coachLegends, coachText } from './compartment-coach-lettering';
import { liveDecal, turnDecals, wallSpec } from './live-decals';
import { point } from './modular/assembly';
import { wagonDepthY, WAGON_ART_DEPTH } from './wagon-depth-layout';
import { Container, Graphics } from 'pixi.js';
import type { Vehicle } from '../shared/types';
import type { MaterialPalette } from './coal-materials';
import type { DisplayPool } from './display-pool';
import type { ArtworkPose } from './vehicle-art-layout';
import { placedCoachParts } from './compartment-coach-model';
import {
  coachVehicleLivery,
  coachVehicleBounds,
} from './compartment-coach-vehicle';
import { coachPalette } from './compartment-coach-drawing';
import { assemblyFaces } from './modular/mesh';
import { createGpuModel } from './gpu/gpu-model';
import { VEHICLE_SELECTION_COLOR } from './vehicle-selection';

type Coach = {
  model: ReturnType<typeof createGpuModel>;
  marker: Graphics;
  angle: number;
  lettering: ReturnType<typeof liveDecal>[];
};

function coachLettering(car: Container, v: Vehicle) {
  return [-1, 1].flatMap((side) =>
    coachLegends(coachVehicleLivery(v)).map(([value, x, z, h]) => {
      const text = coachText(value);
      text.anchor.set(0.5, 1);
      car.addChild(text);
      const local = point(
        (x * v.length) / 12,
        wagonDepthY(side * 1.52, WAGON_ART_DEPTH),
        z,
      );
      return liveDecal(text, wallSpec(local, 0, side, h / 32));
    }),
  );
}
const coaches = new WeakMap<Container, Coach>();

function build(v: Vehicle, materials: MaterialPalette) {
  const car = new Container(),
    model = createGpuModel(coachPalette(materials)),
    marker = new Graphics();
  model.setFaces(
    assemblyFaces(placedCoachParts(coachVehicleLivery(v), 0, v.length)),
  );
  marker.label = 'coach-selection';
  car.addChild(model.root, marker);
  car.label = `vehicle:compartment-coach:${coachVehicleLivery(v)}:gpu`;
  coaches.set(car, {
    model,
    marker,
    angle: NaN,
    lettering: coachLettering(car, v),
  });
  return car;
}

function drawMarker(marker: Graphics, angle: number, length: number) {
  const b = coachVehicleBounds(angle, length);
  marker
    .clear()
    .roundRect(
      b.left - 0.1,
      b.top - 0.1,
      b.right - b.left + 0.2,
      b.bottom - b.top + 0.2,
      0.15,
    )
    .stroke({ color: VEHICLE_SELECTION_COLOR, width: 0.3 });
}

export function createWorldCompartmentCoaches(materials: MaterialPalette) {
  return {
    place(
      pool: DisplayPool<Container>,
      v: Vehicle,
      selected: boolean,
      pose: ArtworkPose,
    ) {
      const key = `coach-gpu:${coachVehicleLivery(v)}:${v.length}`;
      const car = pool.take(v.id, key, () => build(v, materials));
      const coach = coaches.get(car)!;
      car.position.set(pose.x, pose.y);
      coach.model.place(pose.x, pose.y, pose.angle);
      turnDecals(coach.lettering, pose.angle);
      coach.marker.visible = selected;
      if (selected && coach.angle !== pose.angle) {
        coach.angle = pose.angle;
        drawMarker(coach.marker, pose.angle, v.length);
      }
    },
  };
}
