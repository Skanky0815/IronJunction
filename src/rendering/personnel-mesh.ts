import { point } from './modular/assembly';
import type { Surface, Vec3 } from './modular/assembly';
import { surface } from './platform-primitives';
type Section = { center: Vec3; rx: number; ry: number };
const SIDES = 10;
export function personnelLoft(sections: Section[], color: number): Surface[] {
  const rings = sections.map(({ center: c, rx, ry }) =>
    Array.from({ length: SIDES }, (_, i) => {
      const a = (i * Math.PI * 2) / SIDES;
      return point(c.x + rx * Math.cos(a), c.y + ry * Math.sin(a), c.z);
    }),
  );
  return stitch(rings, color);
}
export function personnelOval(c: Vec3, radii: Vec3, color: number) {
  return personnelLoft(
    Array.from({ length: 7 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 6;
      return {
        center: point(c.x, c.y, c.z + Math.sin(a) * radii.z),
        rx: Math.max(0.003, Math.cos(a) * radii.x),
        ry: Math.max(0.003, Math.cos(a) * radii.y),
      };
    }),
    color,
  );
}
export function personnelBone(
  a: Vec3,
  b: Vec3,
  r1: number,
  r2: number,
  color: number,
) {
  const axis = normalized(point(b.x - a.x, b.y - a.y, b.z - a.z));
  const u = normalized(
    cross(axis, Math.abs(axis.z) < 0.9 ? point(0, 0, 1) : point(1, 0, 0)),
  );
  const v = cross(axis, u);
  const ring = (c: Vec3, r: number) =>
    Array.from({ length: SIDES }, (_, i) => {
      const t = (i * 2 * Math.PI) / SIDES,
        x = Math.cos(t) * r,
        y = Math.sin(t) * r;
      return point(
        c.x + u.x * x + v.x * y,
        c.y + u.y * x + v.y * y,
        c.z + u.z * x + v.z * y,
      );
    });
  return stitch([ring(a, r1), ring(b, r2)], color);
}
function stitch(rings: Vec3[][], color: number) {
  const sides = rings.slice(1).flatMap((b, j) =>
    b.map((_, i) => {
      const next = (i + 1) % SIDES,
        a = rings[j];
      return surface([a[i], a[next], b[next], b[i]], color);
    }),
  );
  return [
    surface([...rings[0]].reverse(), color),
    ...sides,
    surface(rings.at(-1)!, color),
  ];
}
const cross = (a: Vec3, b: Vec3) =>
  point(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
function normalized(p: Vec3) {
  const n = Math.hypot(p.x, p.y, p.z) || 1;
  return point(p.x / n, p.y / n, p.z / n);
}
