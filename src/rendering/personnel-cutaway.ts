import { point } from './modular/assembly';
import type { PlacedPart, Vec3 } from './modular/assembly';
import { assemblyFaces } from './modular/mesh';
export function personnelCabCutaway(parts: PlacedPart[]): PlacedPart[] {
  const shapes = assemblyFaces(parts).flatMap((f) => {
    const points = clean(clip(clip(f.points, -3.2, 1), -0.15, -1));
    return points.length < 3
      ? []
      : [
          {
            kind: 'surface' as const,
            points,
            color: f.color,
            material: f.material,
          },
        ];
  });
  return [
    {
      id: 'personnel-study:cutaway',
      origin: point(),
      position: point(),
      angle: 0,
      shapes,
    },
  ];
}
function clip(points: Vec3[], edge: number, sign: number) {
  const result: Vec3[] = [];
  for (let i = 0; i < points.length; i++) {
    const a = points[i],
      b = points[(i + 1) % points.length];
    const insideA = (a.x - edge) * sign >= 0,
      insideB = (b.x - edge) * sign >= 0;
    if (insideA) result.push(a);
    if (insideA !== insideB) {
      const t = (edge - a.x) / (b.x - a.x);
      result.push(point(edge, a.y + (b.y - a.y) * t, a.z + (b.z - a.z) * t));
    }
  }
  return result;
}
function clean(points: Vec3[]) {
  return points.filter((b, i) => {
    const a = points[(i + points.length - 1) % points.length],
      c = points[(i + 1) % points.length];
    const u = point(b.x - a.x, b.y - a.y, b.z - a.z),
      v = point(c.x - b.x, c.y - b.y, c.z - b.z);
    return (
      Math.hypot(
        u.y * v.z - u.z * v.y,
        u.z * v.x - u.x * v.z,
        u.x * v.y - u.y * v.x,
      ) > 1e-10
    );
  });
}
