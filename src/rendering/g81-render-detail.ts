import { point } from './modular/assembly';
import type { Part, Surface, Tube, Vec3 } from './modular/assembly';
export function optimizeG81Parts(
  parts: Part[],
  engineParent = 'g81:engine',
): Part[] {
  return parts.map((p) =>
    p.parent !== engineParent
      ? p
      : {
          ...p,
          shapes: p.shapes.flatMap((s) =>
            s.kind === 'tube' && !s.flatRatio && s.radius <= 0.055
              ? thinTube(s)
              : [s],
          ),
        },
  );
}
function thinTube(t: Tube): Surface[] {
  const axis = unit(
    point(t.to.x - t.from.x, t.to.y - t.from.y, t.to.z - t.from.z),
  );
  const u = unit(
    cross(axis, Math.abs(axis.z) < 0.9 ? point(0, 0, 1) : point(1, 0, 0)),
  );
  const v = cross(axis, u),
    a = ring(t.from, t.radius, u, v),
    b = ring(t.to, t.radius, u, v);
  const polygons = [
    ...a.map((p, i) => [p, a[(i + 1) % 8], b[(i + 1) % 8], b[i]]),
    [...a].reverse(),
    b,
  ];
  return polygons.map((points) => ({
    kind: 'surface',
    points,
    color: t.color,
    material: t.material,
    alpha: t.alpha,
    underlay: t.underlay,
  }));
}
function ring(center: Vec3, radius: number, u: Vec3, v: Vec3) {
  return Array.from({ length: 8 }, (_, i) => {
    const angle = (i * Math.PI) / 4,
      c = radius * Math.cos(angle),
      s = radius * Math.sin(angle);
    return point(
      center.x + u.x * c + v.x * s,
      center.y + u.y * c + v.y * s,
      center.z + u.z * c + v.z * s,
    );
  });
}
const unit = (p: Vec3) => {
  const length = Math.hypot(p.x, p.y, p.z);
  return length > 1e-10
    ? point(p.x / length, p.y / length, p.z / length)
    : point(1, 0, 0);
};
const cross = (a: Vec3, b: Vec3) =>
  point(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
