import { point } from '../../rendering/modular/assembly';
import type { PlacedPart, Vec3 } from '../../rendering/modular/assembly';
import { assemblyFaces } from '../../rendering/modular/mesh';

export type Bounds = { min: Vec3; max: Vec3 };
export type Gap = { x: number; y: number; z: number; distance: number };
const AXES = ['x', 'y', 'z'] as const;
export const COLLISION_TOLERANCE = 0.002;

export function boundsOf(points: Vec3[]): Bounds | null {
  if (!points.length) return null;
  const min = point(Infinity, Infinity, Infinity),
    max = point(-Infinity, -Infinity, -Infinity);
  for (const p of points)
    for (const axis of AXES) {
      min[axis] = Math.min(min[axis], p[axis]);
      max[axis] = Math.max(max[axis], p[axis]);
    }
  return { min, max };
}

export function partBounds(parts: PlacedPart[]) {
  const result = new Map<string, Bounds>();
  for (const part of parts) {
    const b = boundsOf(assemblyFaces([part]).flatMap((f) => f.points));
    if (b) result.set(part.id, b);
  }
  return result;
}

export function unionBounds(all: Iterable<Bounds>): Bounds | null {
  return boundsOf([...all].flatMap((b) => [b.min, b.max]));
}

export const boundsCentre = (b: Bounds) =>
  point(
    (b.min.x + b.max.x) / 2,
    (b.min.y + b.max.y) / 2,
    (b.min.z + b.max.z) / 2,
  );

export function overlaps(
  a: Bounds,
  b: Bounds,
  tolerance = COLLISION_TOLERANCE,
) {
  return AXES.every(
    (axis) =>
      Math.min(a.max[axis], b.max[axis]) - Math.max(a.min[axis], b.min[axis]) >
      tolerance,
  );
}

export function gapBetween(a: Bounds, b: Bounds): Gap {
  const [x, y, z] = AXES.map((axis) =>
    Math.max(0, a.min[axis] - b.max[axis], b.min[axis] - a.max[axis]),
  );
  return { x, y, z, distance: Math.hypot(x, y, z) };
}

export function nearestPart(bounds: Map<string, Bounds>, id: string) {
  const own = bounds.get(id);
  if (!own) return null;
  let best: { id: string; gap: Gap } | null = null;
  for (const [other, b] of bounds) {
    if (other === id) continue;
    const gap = gapBetween(own, b);
    if (!best || gap.distance < best.gap.distance) best = { id: other, gap };
  }
  return best;
}

export const vertexCount = (parts: PlacedPart[]) =>
  assemblyFaces(parts).reduce((n, f) => n + f.points.length, 0);
