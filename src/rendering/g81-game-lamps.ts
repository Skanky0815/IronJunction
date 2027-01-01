import { isG10 } from '../shared/vehicle-parts';
import { wetGoods, goodsVariant } from '../shared/g9-geometry';
import { G80 } from '../shared/g80-geometry';
import { earlyKey, hasG12Chassis } from '../shared/g12-family';
import { g12Extension } from '../shared/g12-geometry';
import { g12Lamp } from './g12-anchors';
import { G10L } from '../shared/g10l-geometry';
import type { GameState, Vehicle } from '../shared/types';
import { renderPartPoses } from './vehicle-grade';
import { g81LampPosition } from './g81-details';
import { point } from './modular/assembly';
import { lampLight, locoLampSpots } from './loco-lamps';
import type { LampSink } from './loco-lamps';
export function g81Lamps(
  sink: LampSink,
  v: Vehicle,
  mode: string,
  s: GameState,
  tail = false,
) {
  const poses = renderPartPoses(s, v.id);
  const extension = isG10(v.model) ? G10L.extension : g12Extension(v) / 2;
  for (const spot of locoLampSpots(v.facing, mode, tail)) {
    const { end, side } = spot;
    const pose = poses.find(
      (p) => p.partId === (end > 0 ? 'engine' : 'tender'),
    );
    if (pose)
      lampLight(
        sink,
        pose,
        lampPoint(end, side, pose.center - end * extension, v.model),
        spot,
      );
  }
}

function lampPoint(end: number, side: number, center: number, model: string) {
  const lamp = hasG12Chassis(model)
    ? g12Lamp(end, side, !!earlyKey(model))
    : g81LampPosition(end, side);
  const short = goodsVariant(model);
  return point(
    lamp.x +
      end * 0.11 -
      center +
      (short ? end * (G80.shift - (wetGoods(short)?.shift ?? 0)) : 0),
    lamp.y,
    lamp.z,
  );
}
