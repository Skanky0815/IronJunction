import { point, type Vec3 } from './modular/assembly';
import { surface } from './platform-primitives';

export function facet(side: number, vertices: Vec3[], color: number) {
  return surface(side > 0 ? vertices.reverse() : vertices, color, 'coachPaint');
}

export function pressed(
  x: number,
  side: number,
  y: number,
  z: number,
  w: number,
  h: number,
) {
  const at = (u: number, v: number, depth = 0) =>
    point(x + w * u, side * (y + depth), z + h * v);
  const a = at(0, 0),
    b = at(1, 0),
    c = at(1, 1),
    d = at(0, 1);
  const depth = Math.min(0.075, w * 0.102);
  const peak = at(0.5, 0.5, depth);
  return [
    facet(side, [a, b, peak], 0x77382e),
    facet(side, [b, c, peak], 0x914337),
    facet(side, [c, d, peak], 0xb76455),
    facet(side, [d, a, peak], 0xa35042),
  ];
}
