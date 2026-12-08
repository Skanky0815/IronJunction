import type { GameState, Vehicle } from '../shared/types';
import { vehiclePartPoses } from '../simulation/vehicle-part-poses';
import { lampLight, locoLampSpots } from './loco-lamps';
import type { LampSink } from './loco-lamps';
import { point } from './modular/assembly';
import { s9LampPosition } from './s9-anchors';

export function s9Lamps(
  sink: LampSink,
  v: Vehicle,
  mode: string,
  s: GameState,
  tail = false,
) {
  const poses = vehiclePartPoses(s, v.id);
  for (const spot of locoLampSpots(v.facing, mode, tail)) {
    const { end, side } = spot;
    const pose = poses.find(
      (p) => p.partId === (end > 0 ? 'engine' : 'tender'),
    );
    if (!pose) continue;
    const lamp = s9LampPosition(end, side);
    lampLight(
      sink,
      pose,
      point(lamp.x + end * 0.105 - pose.center, lamp.y, lamp.z),
      spot,
    );
  }
}
