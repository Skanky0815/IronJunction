import type { Vehicle } from '../shared/types';
import type { VehiclePose } from './vehicle-layout';
import { point, project, transform } from './modular/assembly';
import { t11LampPosition } from './t11-lamps';
import { lampLight, locoLampSpots } from './loco-lamps';
import type { LampSink, LampSpot } from './loco-lamps';
function spotOffsets(spots: LampSpot[]) {
  return spots.map(({ end, side }) => {
    const lamp = t11LampPosition(end, side);
    return point(lamp.x + end * 0.11, lamp.y, lamp.z);
  });
}
export function t11SpotPoints(spots: LampSpot[], angle: number) {
  return spotOffsets(spots).map((p) => project(transform(p, point(), angle)));
}
export function t11GameLightPoints(
  facing: number,
  mode: string,
  angle: number,
) {
  return t11SpotPoints(locoLampSpots(facing, mode), angle);
}
export function t11Lamps(
  sink: LampSink,
  v: Vehicle,
  mode: string,
  pose: VehiclePose,
  tail = false,
) {
  const spots = locoLampSpots(v.facing, mode, tail);
  spotOffsets(spots).forEach((p, i) => lampLight(sink, pose, p, spots[i]));
}
