import type { Cab, Point } from '../shared/types';
import type { CabLook } from './world-view-types';
import { cabProjector } from './cab-projection';
import type { CabLayout, Target } from './cab-layout';
export type { Lever } from './cab-layout';
type Size = { width: number; height: number };
function distance(p: Point, a: Point, b: Point) {
  const dx = b.x - a.x,
    dy = b.y - a.y;
  const t = Math.max(
    0,
    Math.min(
      1,
      ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1),
    ),
  );
  return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
}
export function pickCab(
  layout: CabLayout,
  look: CabLook,
  size: Size,
  cab: Cab,
  p: Point,
) {
  const project = cabProjector(layout, look, size);
  const { targets, wheel } = layout.controls(project, cab);
  let best = Infinity,
    hit: Target | undefined;
  for (const target of targets) {
    const { path, radius } = target;
    for (let i = 1; i < path.length; i++) {
      const d = distance(p, path[i - 1], path[i]);
      if (d <= radius && d < best) {
        best = d;
        hit = target;
      }
    }
  }
  if (hit || !wheel) return hit;
  const { hub, radius, handle, travel } = wheel;
  if (
    distance(p, hub, hub) <= radius + 9 ||
    distance(p, handle[0], handle[1]) <= 13
  )
    return { kind: 'direction' as const, hub, radius, travel };
}
