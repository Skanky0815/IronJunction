import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
import { assemblyFaces } from './modular/mesh';

export function tiltT3Hatch(part: Part, angle: number): Part {
  const rotate = (p: Vec3) =>
    point(
      p.x,
      p.y * Math.cos(angle) - p.z * Math.sin(angle),
      p.y * Math.sin(angle) + p.z * Math.cos(angle),
    );
  return {
    ...part,
    shapes: part.shapes.flatMap<Part['shapes'][number]>((s) => {
      if (s.kind === 'tube')
        return [{ ...s, from: rotate(s.from), to: rotate(s.to) }];
      if (s.kind === 'surface') return [{ ...s, points: s.points.map(rotate) }];
      return assemblyFaces([
        {
          id: 'hatch-box',
          origin: point(),
          position: point(),
          angle: 0,
          shapes: [s],
        },
      ]).map((f) => ({
        kind: 'surface' as const,
        points: f.points.map(rotate),
        color: f.color,
        material: f.material,
      }));
    }),
  };
}
