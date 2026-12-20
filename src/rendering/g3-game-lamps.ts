import { s1Lamp } from './s1-model';
import type { GameState, Vehicle } from '../shared/types';
import { vehiclePartPoses } from '../simulation/vehicle-part-poses';
import { lampLight, locoLampSpots } from './loco-lamps';
import type { LampSink } from './loco-lamps';
import { point } from './modular/assembly';
import { g3LampPosition } from './g3-anchors';

export function g3Lamps(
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
    const lamp = (v.model === 'Preußische S 1' ? s1Lamp : g3LampPosition)(
      end,
      side,
    );
    lampLight(
      sink,
      pose,
      point(lamp.x + end * 0.105 - pose.center, lamp.y, lamp.z),
      spot,
    );
  }
}
