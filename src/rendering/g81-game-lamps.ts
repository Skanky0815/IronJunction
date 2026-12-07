import type { Graphics } from 'pixi.js';
import type { GameState, Vehicle } from '../shared/types';
import { vehiclePartPoses } from '../simulation/vehicle-part-poses';
import { g81LampPosition } from './g81-details';
import { point, project, transform } from './modular/assembly';
import { lampFacesViewer, locoLampSpots, paintLamp } from './loco-lamps';
export function drawG81Lamps(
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
  const lamp = g81LampPosition(end, side);
  return project(
    transform(
      point(lamp.x + end * 0.11 - center, lamp.y, lamp.z),
      point(),
      angle,
    ),
  );
}
