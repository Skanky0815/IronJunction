import type { PlacedPart } from './modular/assembly';
import { assemblyFaces } from './modular/mesh';

export function t3WheelPlanes(parts: PlacedPart[]) {
  const faces = assemblyFaces(
    parts.filter((p) => p.id.endsWith(':counterweight')),
  ).filter((f) => f.points.length > 4 && f.normal.y > 1e-7);
  const unique = new Map<string, (typeof faces)[number]>();
  for (const f of faces) {
    const p = f.points[0],
      n = f.normal;
    const key = [n.x, n.y, n.z, p.x * n.x + p.y * n.y + p.z * n.z]
      .map((v) => v.toFixed(5))
      .join(':');
    unique.set(key, f);
  }
  return [...unique.values()];
}
