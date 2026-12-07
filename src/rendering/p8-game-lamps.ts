import { P8_ART_CENTER, P8_TENDER_GAP } from '../shared/p8-geometry';
import type { Graphics } from 'pixi.js';
import type { GameState, Vehicle } from '../shared/types';
import { vehiclePartPoses } from '../simulation/vehicle-part-poses';
import { p8LampPosition } from './p8-anchors';
import { point, project, transform } from './modular/assembly';
import { lampFacesViewer, locoLampSpots, paintLamp } from './loco-lamps';
export function drawP8Lamps(
  g: Graphics,
  v: Vehicle,
  mode: string,
  s: GameState,
  tail = false,
) {
  const poses = vehiclePartPoses(s, v.id);
  for (const { end, side, red } of locoLampSpots(v.facing, mode, tail)) {
    const pose = poses.find(
      (p) => p.partId === (end > 0 ? 'engine' : 'tender'),
    );
    if (!pose || !lampFacesViewer(end, pose.angle)) continue;
    const p = lampPoint(end, side, pose.center, pose.angle);
    paintLamp(g, pose.x + p.x, pose.y + p.y, red);
  }
}

function lampPoint(end: number, side: number, center: number, angle: number) {
  const lamp = p8LampPosition(end, side);
  return project(
    transform(
      point(
        lamp.x +
          end * 0.105 -
          (end < 0 ? P8_TENDER_GAP : 0) -
          center -
          P8_ART_CENTER,
        lamp.y,
        lamp.z,
      ),
      point(),
      angle,
    ),
  );
}
