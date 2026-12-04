import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';

export function coachLengthLayout(parts: Part[], length: number): Part[] {
  const ratio = length / 12;
  const local = (v: Vec3) => point(v.x * ratio, v.y, v.z);
  return parts.map((p) => ({
    ...p,
    origin: local(p.origin),
    anchors:
      p.anchors &&
      Object.fromEntries(
        Object.entries(p.anchors).map(([id, v]) => [id, local(v)]),
      ),
    shapes: /^coach:(axle|wheel|wheel-spokes|suspension|brakes):/.test(p.id)
      ? p.shapes
      : p.shapes.map((s) => {
          if (s.kind === 'surface')
            return { ...s, points: s.points.map(local) };
          if (s.kind === 'tube')
            return { ...s, from: local(s.from), to: local(s.to) };
          return { ...s, from: local(s.from), size: local(s.size) };
        }),
  }));
}
