import {
  s3Lamp,
  s4Lamp,
  s51Lamp,
  s52Lamp,
  s6Lamp,
  tenLamp,
} from '../shared/s3-geometry';
import { s1Lamp } from './s1-model';
import type { GameState, Vehicle } from '../shared/types';
import { renderPartPoses } from './vehicle-grade';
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
  const poses = renderPartPoses(s, v.id);
  for (const spot of locoLampSpots(v.facing, mode, tail)) {
    const { end, side } = spot;
    const pose = poses.find(
      (p) => p.partId === (end > 0 ? 'engine' : 'tender'),
    );
    if (!pose) continue;
    const lamp = lampPosition(v.model)(end, side);
    lampLight(
      sink,
      pose,
      point(lamp.x + end * 0.105 - pose.center, lamp.y, lamp.z),
      spot,
    );
  }
}

function lampPosition(model: string) {
  if (model === 'Preußische S 4') return s4Lamp;
  if (model === 'Preußische S 5.2') return s52Lamp;
  if (model === 'Preußische S 10') return tenLamp('s10');
  if (model === 'Preußische S 10.1') return tenLamp('s101');
  if (model === 'Preußische S 6') return s6Lamp;
  if (model === 'Preußische S 5.1') return s51Lamp;
  if (model === 'Preußische S 3') return s3Lamp;
  return model === 'Preußische S 1' ? s1Lamp : g3LampPosition;
}
