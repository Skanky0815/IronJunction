import type { Graphics } from 'pixi.js';
import type { Vehicle } from '../shared/types';
import type { ArtworkPose } from './vehicle-art-layout';
import { point, project, transform } from './modular/assembly';
import { t3LightPosition } from './t3-lamps';
import { T3 } from './t3-spec';
export function t3GameLightPoints(facing: number, mode: string, angle: number) {
  const lamps =
    mode === 'train'
      ? [-1, 1].map((side) => [facing, side])
      : [-1, 1].map((end) => [end, facing]);
  return lamps.map(([end, side]) => {
    const p = t3LightPosition(end, side);
    return project(transform(point(p.x + T3.center, p.y, p.z), point(), angle));
  });
}
export function drawT3Lamps(
  g: Graphics,
  v: Vehicle,
  mode: string,
  pose: ArtworkPose,
) {
  for (const p of t3GameLightPoints(v.facing, mode, pose.angle)) {
    g.circle(pose.x + p.x, pose.y + p.y, 0.2).fill({
      color: 0xffd484,
      alpha: 0.22,
    });
    g.circle(pose.x + p.x, pose.y + p.y, 0.085).fill(0xffedb5);
  }
}
