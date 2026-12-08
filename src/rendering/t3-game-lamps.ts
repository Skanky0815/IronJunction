import type { Vehicle } from '../shared/types';
import type { VehiclePose } from './vehicle-layout';
import { point, project, transform } from './modular/assembly';
import { t3LightPosition } from './t3-lamps';
import { T3 } from './t3-spec';
import { lampLight, locoLampSpots } from './loco-lamps';
import type { LampSink, LampSpot } from './loco-lamps';
function spotOffsets(spots: LampSpot[]) {
  return spots.map(({ end, side }) => {
    const p = t3LightPosition(end, side);
    return point(p.x + T3.center, p.y, p.z);
  });
}
export function t3SpotPoints(spots: LampSpot[], angle: number) {
  return spotOffsets(spots).map((p) => project(transform(p, point(), angle)));
}
export function t3GameLightPoints(facing: number, mode: string, angle: number) {
  return t3SpotPoints(locoLampSpots(facing, mode), angle);
}
export function t3Lamps(
  sink: LampSink,
  v: Vehicle,
  mode: string,
  pose: VehiclePose,
  tail = false,
) {
  const spots = locoLampSpots(v.facing, mode, tail);
  spotOffsets(spots).forEach((p, i) => lampLight(sink, pose, p, spots[i]));
}
