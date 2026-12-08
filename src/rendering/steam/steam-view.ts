import { DEPTH_RANGE, viewSlant } from '../three/three-projection';
import type { CameraView } from '../world-view-types';

type Viewport = { clientWidth: number; clientHeight: number };

export function steamView(
  view: CameraView,
  size: Viewport,
  sun: ArrayLike<number>,
) {
  const rotation = view.rotation ?? 0,
    s = Math.sin(rotation),
    c = Math.cos(rotation),
    k = viewSlant(view),
    reach = Math.hypot(k, 1),
    length = Math.hypot(sun[0], sun[1], sun[2]) || 1,
    [x, y, z] = [sun[0] / length, sun[1] / length, sun[2] / length];
  return {
    pixel: [
      (2 * view.scale) / size.clientWidth,
      (2 * view.scale) / size.clientHeight,
    ],
    depth: reach / (2 * DEPTH_RANGE),
    toSun: [
      c * x - s * y,
      (-s * x - c * y + k * z) / reach,
      (s * k * x + c * k * y + z) / reach,
    ],
  };
}
