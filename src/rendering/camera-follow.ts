import { centerOn } from './camera-transform';
import type { ScreenAnchor } from './camera-transform';
import type { Point } from '../shared/types';
import type { CameraView } from './world-view-types';

export const FOLLOW_RATE = 4;
export const FOLLOW_ANCHOR: ScreenAnchor = { x: 0.5, y: 2 / 3 };

export function followStep(
  view: CameraView,
  target: Point,
  size: { width: number; height: number },
  dt: number,
) {
  const blend = 1 - Math.exp(-FOLLOW_RATE * Math.max(0, dt));
  const { tx, ty } = centerOn(
    view,
    target,
    { clientWidth: size.width, clientHeight: size.height },
    FOLLOW_ANCHOR,
  );
  view.tx += (tx - view.tx) * blend;
  view.ty += (ty - view.ty) * blend;
}
