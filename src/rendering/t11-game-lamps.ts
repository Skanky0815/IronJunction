import type { Graphics } from 'pixi.js';
import type { Vehicle } from '../shared/types';
import type { VehiclePose } from './vehicle-layout';
import { point, project, transform } from './modular/assembly';
import { t11LampPosition } from './t11-lamps';
import { lampFacesViewer, locoLampSpots, paintLamp } from './loco-lamps';
import type { LampSpot } from './loco-lamps';
export function t11SpotPoints(spots: LampSpot[], angle: number) {
  return spots.map(({ end, side }) => {
    const lamp = t11LampPosition(end, side);
    const p = { ...lamp, x: lamp.x + end * 0.11 };
    return project(transform(point(p.x, p.y, p.z), point(), angle));
  });
}
export function t11GameLightPoints(
  facing: number,
  mode: string,
  angle: number,
) {
  return t11SpotPoints(locoLampSpots(facing, mode), angle);
}
export function drawT11Lamps(
  g: Graphics,
  v: Vehicle,
  mode: string,
  pose: VehiclePose,
  tail = false,
) {
  const spots = locoLampSpots(v.facing, mode, tail).filter((spot) =>
    lampFacesViewer(spot.end, pose.angle),
  );
  t11SpotPoints(spots, pose.angle).forEach((p, i) =>
    paintLamp(g, pose.x + p.x, pose.y + p.y, spots[i].red),
  );
}
