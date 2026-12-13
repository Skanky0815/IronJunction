import type { Point } from '../../../shared/types';
import { point } from '../../modular/assembly';
import type { MaterialKind, Surface } from '../../modular/assembly';
import { surface } from '../../platform-primitives';
import { RAIL_COLORS, RAIL_PROFILE, RAIL_TOP } from './track3d-profile';

type Colors = { top: number; side: number; material?: MaterialKind };
const DEFAULT: Colors = {
  top: RAIL_COLORS.head,
  side: RAIL_COLORS.web,
  material: 'platformIron',
};

function side(points: ReturnType<typeof point>[], color: number): Surface {
  return { ...surface(points, color), detail: 1 };
}

function normals(points: Point[]) {
  return points.map((_, i) => {
    const a = points[Math.max(0, i - 1)],
      b = points[Math.min(points.length - 1, i + 1)],
      l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    return { x: -(b.y - a.y) / l, y: (b.x - a.x) / l };
  });
}

export function polylinePrism(
  points: Point[],
  width: number,
  colors = DEFAULT,
  depth = RAIL_PROFILE.height,
): Surface[] {
  if (points.length < 2) return [];
  const n = normals(points),
    edge = (k: number, z: number) =>
      points.map((p, i) => point(p.x + n[i].x * k, p.y + n[i].y * k, z)),
    left = edge(width / 2, RAIL_TOP),
    right = edge(-width / 2, RAIL_TOP),
    leftLow = edge(width / 2, RAIL_TOP - depth),
    rightLow = edge(-width / 2, RAIL_TOP - depth);
  return points
    .slice(1)
    .flatMap((_, i) => [
      surface(
        [right[i], right[i + 1], left[i + 1], left[i]],
        colors.top,
        colors.material,
      ),
      side([left[i], left[i + 1], leftLow[i + 1], leftLow[i]], colors.side),
      side([rightLow[i], rightLow[i + 1], right[i + 1], right[i]], colors.side),
    ]);
}

export function polygonPrism(
  outline: Point[],
  colors = DEFAULT,
  depth = RAIL_PROFILE.headDepth,
): Surface[] {
  if (outline.length < 3) return [];
  const top = outline.map((p) => point(p.x, p.y, RAIL_TOP)),
    low = outline.map((p) => point(p.x, p.y, RAIL_TOP - depth));
  return [
    surface(top, colors.top, colors.material),
    ...outline.map((_, i) => {
      const j = (i + 1) % outline.length;
      return side([top[i], top[j], low[j], low[i]], colors.side);
    }),
  ];
}
