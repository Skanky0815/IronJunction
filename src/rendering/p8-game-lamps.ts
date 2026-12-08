import { P8_ART_CENTER, P8_TENDER_GAP } from '../shared/p8-geometry';
import type { GameState, Vehicle } from '../shared/types';
import { vehiclePartPoses } from '../simulation/vehicle-part-poses';
import { p8LampPosition } from './p8-anchors';
import { point } from './modular/assembly';
import { lampLight, locoLampSpots } from './loco-lamps';
import type { LampSink } from './loco-lamps';
export function p8Lamps(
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
    if (pose) lampLight(sink, pose, lampPoint(end, side, pose.center), spot);
  }
}

function lampPoint(end: number, side: number, center: number) {
  const lamp = p8LampPosition(end, side);
  return point(
    lamp.x +
      end * 0.105 -
      (end < 0 ? P8_TENDER_GAP : 0) -
      center -
      P8_ART_CENTER,
    lamp.y,
    lamp.z,
  );
}
