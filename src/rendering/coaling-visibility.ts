import { toScreen } from './camera-transform';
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
  const corners = [bounds.left, bounds.right].flatMap((x) =>
    [bounds.top, bounds.bottom].map((y) => toScreen(view, { x, y })),
  );
  return (
    Math.max(...corners.map((p) => p.x)) >= 0 &&
    Math.max(...corners.map((p) => p.y)) >= 0 &&
    Math.min(...corners.map((p) => p.x)) <= viewport.clientWidth &&
    Math.min(...corners.map((p) => p.y)) <= viewport.clientHeight
  );
}
