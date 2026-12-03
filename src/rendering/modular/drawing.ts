import type { Graphics } from 'pixi.js';
import { project } from './assembly';
import type { PlacedPart } from './assembly';
import { assemblyFaces, litColor } from './mesh';
export function paintAssemblyParts(
  g: Graphics,
  parts: PlacedPart[],
  detailed = true,
) {
  g.clear();
  const geometry = detailed
    ? parts
    : parts
        .filter((p) => p.id !== 'valve')
        .map((p) => ({
          ...p,
          shapes: p.shapes.filter((s) => s.kind !== 'tube' || s.radius >= 0.05),
        }));
  for (const face of assemblyFaces(geometry)) {
    const flat = face.points.flatMap((p) => {
      const q = project(p);
      return [q.x, q.y];
    });
    g.poly(flat).fill(litColor(face.color, face.light));
  }
}
