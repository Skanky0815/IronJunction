import type { Graphics } from 'pixi.js';
import type { Vehicle } from '../shared/types';
import type { VehiclePose } from './vehicle-layout';
import { point, project, transform } from './modular/assembly';
import { t3LightPosition } from './t3-lamps';
import { T3 } from './t3-spec';
import { lampFacesViewer, locoLampSpots, paintLamp } from './loco-lamps';
import type { LampSpot } from './loco-lamps';
export function t3SpotPoints(spots: LampSpot[], angle: number) {
  return spots.map(({ end, side }) => {
    const p = t3LightPosition(end, side);
    return project(transform(point(p.x + T3.center, p.y, p.z), point(), angle));
  });
}
export function t3GameLightPoints(facing: number, mode: string, angle: number) {
  return t3SpotPoints(locoLampSpots(facing, mode), angle);
}
export function drawT3Lamps(
  g: Graphics,
  v: Vehicle,
  mode: string,
  pose: VehiclePose,
  tail = false,
) {
  const spots = locoLampSpots(v.facing, mode, tail).filter((spot) =>
    lampFacesViewer(spot.end, pose.angle),
  );
  t3SpotPoints(spots, pose.angle).forEach((p, i) =>
    paintLamp(g, pose.x + p.x, pose.y + p.y, spots[i].red),
  );
}
