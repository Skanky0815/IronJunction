import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
import { surface } from './platform-primitives';

export const wagonPart = (
  id: string,
  shapes: Part['shapes'],
  origin = point(),
): Part => ({ id: `g10:${id}`, parent: 'g10', origin, shapes });
export function wheelRing(
  x: number,
  y: number,
  z: number,
  outer: number,
  inner: number,
  depth: number,
  color: number,
) {
  const p = (a: number, r: number, side: number) =>
    point(x + Math.cos(a) * r, y + (side * depth) / 2, z + Math.sin(a) * r);
  return Array.from({ length: 24 }, (_, i) => {
    const a = (i * Math.PI) / 12,
      b = a + Math.PI / 12;
    return ringSegment(p, a, b, outer, inner, color);
  }).flat();
}
export function linkLoop(center: Vec3, width: number, height: number) {
  const outside = [
    point(center.x - width / 2, center.y, center.z),
    point(center.x, center.y, center.z + height / 2),
    point(center.x + width / 2, center.y, center.z),
    point(center.x, center.y, center.z - height / 2),
  ];
  return outside.map((p, i) => ({
    kind: 'tube' as const,
    from: p,
    to: outside[(i + 1) % 4],
    radius: 0.024,
    color: 0x4b4d48,
  }));
}

function ringSegment(
  p: (a: number, r: number, side: number) => Vec3,
  a: number,
  b: number,
  outer: number,
  inner: number,
  color: number,
) {
  return [
    surface(
      [p(a, outer, -1), p(b, outer, -1), p(b, outer, 1), p(a, outer, 1)],
      color,
    ),
    surface(
      [p(a, inner, 1), p(b, inner, 1), p(b, inner, -1), p(a, inner, -1)],
      color,
    ),
    ...[-1, 1].map((s) => {
      const points = [
        p(a, inner, s),
        p(b, inner, s),
        p(b, outer, s),
        p(a, outer, s),
      ];
      return surface(s < 0 ? points.reverse() : points, color);
    }),
  ];
}
