import type { Point } from '../shared/types';
import { visibleNear } from './camera-transform';
import type { CameraView } from './world-view-types';
import { CAB_FAR } from './three/cab-detail';

export type SignalView = {
  view?: CameraView;
  cabOrigin?: Point;
  viewport?: { clientWidth: number; clientHeight: number };
};

export function signalVisible(
  point: Point,
  radius: number,
  { view, viewport, cabOrigin }: SignalView,
) {
  if (cabOrigin) {
    const dx = point.x - cabOrigin.x;
    const dy = point.y - cabOrigin.y;
    return dx * dx + dy * dy <= (CAB_FAR + radius) ** 2;
  }
  return !view || !viewport || visibleNear(view, viewport, point, radius);
}
