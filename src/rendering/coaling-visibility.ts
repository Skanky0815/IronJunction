import type { Point } from '../shared/types';
import type { CameraView } from './world-view-types';

export function coalingBounds(ground: Point, angle: number) {
  const c = Math.cos(angle),
    s = Math.sin(angle);
  const corners = [-10, 6].flatMap((x) =>
    [-8, 6].map((y) => ({
      x: ground.x + x * c - y * s,
      y: ground.y + x * s + y * c,
    })),
  );
  return {
    left: Math.min(...corners.map((p) => p.x)),
    right: Math.max(...corners.map((p) => p.x)),
    top: Math.min(...corners.map((p) => p.y)) - 3.4,
    bottom: Math.max(...corners.map((p) => p.y)) + 0.1,
  };
}

export function coalingOnScreen(
  bounds: ReturnType<typeof coalingBounds>,
  view: CameraView,
  viewport: { clientWidth: number; clientHeight: number },
) {
  return (
    bounds.right * view.scale + view.tx >= 0 &&
    bounds.bottom * view.scale + view.ty >= 0 &&
    bounds.left * view.scale + view.tx <= viewport.clientWidth &&
    bounds.top * view.scale + view.ty <= viewport.clientHeight
  );
}
