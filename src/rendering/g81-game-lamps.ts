import type { Graphics } from 'pixi.js';
import type { GameState, Vehicle } from '../shared/types';
import { vehiclePartPoses } from '../simulation/vehicle-part-poses';
import { g81LampPosition } from './g81-details';
import { point, project, transform } from './modular/assembly';
export function drawG81Lamps(
  g: Graphics,
  v: Vehicle,
  mode: string,
  s: GameState,
) {
  const poses = vehiclePartPoses(s, v.id),
    lamps =
      mode === 'train'
        ? [-1, 1].map((side) => [v.facing, side])
        : [-1, 1].map((end) => [end, v.facing]);
  for (const [end, side] of lamps) {
    const pose = poses.find(
      (p) => p.partId === (end > 0 ? 'engine' : 'tender'),
    );
    if (!pose) continue;
    const p = lampPoint(end, side, pose.center, pose.angle);
    g.circle(pose.x + p.x, pose.y + p.y, 0.2).fill({
      color: 0xffd484,
      alpha: 0.22,
    });
    g.circle(pose.x + p.x, pose.y + p.y, 0.085).fill(0xffedb5);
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
