import type { Point } from '../shared/types';
import type { CameraView } from './world-view-types';

export const FOLLOW_RATE = 4;

export function followStep(
  view: CameraView,
  target: Point,
  size: { width: number; height: number },
  dt: number,
) {
  const blend = 1 - Math.exp(-FOLLOW_RATE * Math.max(0, dt));
  const tx = size.width / 2 - target.x * view.scale,
    ty = size.height / 2 - target.y * view.scale;
  view.tx += (tx - view.tx) * blend;
  view.ty += (ty - view.ty) * blend;
}
