import { point } from './modular/assembly';
import type { PlacedPart, Vec3 } from './modular/assembly';

export function streamPart(
  id: string,
  from: Vec3,
  to: Vec3,
  layers: { radius: number; color: number; alpha?: number; dx?: number }[],
): PlacedPart {
  return {
    id,
    origin: point(),
    position: point(),
    angle: 0,
    shapes: layers.map(({ radius, color, alpha, dx = 0 }) => ({
      kind: 'tube' as const,
      from: point(from.x + dx, from.y, from.z),
      to: point(to.x + dx, to.y, to.z),
      radius,
      color,
      alpha,
    })),
  };
}
