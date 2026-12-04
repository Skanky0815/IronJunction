import type { Graphics } from 'pixi.js';
import type { Vehicle } from '../shared/types';
import type { ArtworkPose } from './vehicle-art-layout';
import { point, project, transform } from './modular/assembly';
import { t11LampPosition } from './t11-lamps';
export function t11GameLightPoints(
  facing: number,
  mode: string,
  angle: number,
) {
  const lamps =
    mode === 'train'
      ? [-1, 1].map((side) => [facing, side])
      : [-1, 1].map((end) => [end, facing]);
  return lamps.map(([end, side]) => {
    const lamp = t11LampPosition(end, side);
    const p = { ...lamp, x: lamp.x + end * 0.11 };
    return project(transform(point(p.x, p.y, p.z), point(), angle));
  });
}
export function drawT11Lamps(
  g: Graphics,
  v: Vehicle,
  mode: string,
  pose: ArtworkPose,
) {
  for (const p of t11GameLightPoints(v.facing, mode, pose.angle)) {
    g.circle(pose.x + p.x, pose.y + p.y, 0.2).fill({
      color: 0xffd484,
      alpha: 0.22,
    });
    g.circle(pose.x + p.x, pose.y + p.y, 0.085).fill(0xffedb5);
  }
}
