import { xviiihLamp } from './xviiih-gear';
import { bay55Lamp } from './bay55-gear';
import { g34hLamp } from './g34h-gear';
import { p35nLamp } from './p35n-gear';
import { XVIIIH } from '../shared/xviiih-geometry';
import { BAY55 } from '../shared/bay55-geometry';
import { G34H } from '../shared/g34h-geometry';
import { P35N } from '../shared/p35n-geometry';
import { s36Lamp } from './s36-anchors';
import type { GameState, Vehicle } from '../shared/types';
import { renderPartPoses } from './vehicle-grade';
import { lampLight, locoLampSpots } from './loco-lamps';
import type { LampSink } from './loco-lamps';
import { point } from './modular/assembly';
import { s9LampPosition } from './s9-anchors';

function lampAt(v: Vehicle, end: number, side: number) {
  if (v.model === XVIIIH.model) return xviiihLamp(end, side);
  const lamp =
    v.model === BAY55.model
      ? bay55Lamp(end, side)
      : v.model === G34H.model
        ? g34hLamp(end, side)
        : v.model === P35N.model
          ? p35nLamp(end, side)
          : v.model === 'Bayerische S 3/6'
            ? s36Lamp(end, side)
            : s9LampPosition(end, side);
  return lamp;
}
export function s9Lamps(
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
    const lamp = lampAt(v, end, side);
    lampLight(
      sink,
      pose,
      point(
        lamp.x +
          end * (v.model === 'Preußische S 9' ? 0.105 : 0.14) -
          pose.center,
        lamp.y,
        lamp.z,
      ),
      spot,
    );
  }
}
