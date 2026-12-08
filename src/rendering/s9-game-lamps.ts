import type { Graphics } from 'pixi.js';
import type { GameState, Vehicle } from '../shared/types';
import { vehiclePartPoses } from '../simulation/vehicle-part-poses';
import { lampFacesViewer, locoLampSpots, paintLamp } from './loco-lamps';
import { point, project, transform } from './modular/assembly';
import { s9LampPosition } from './s9-anchors';

export function drawS9Lamps(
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
    const lamp = s9LampPosition(end, side),
      p = project(
        transform(
          point(lamp.x + end * 0.105 - pose.center, lamp.y, lamp.z),
          point(),
          pose.angle,
        ),
      );
    paintLamp(g, pose.x + p.x, pose.y + p.y, red);
  }
}
