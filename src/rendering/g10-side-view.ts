import type { ModelLayer } from './model-layer';
import type { MaterialPalette } from './coal-materials';
import { point, withDefaultView } from './modular/assembly';
import type { PlacedPart, Vec3 } from './modular/assembly';
import { assemblyFaces } from './modular/mesh';
import type { Face } from './modular/mesh';
import { materialFrame } from './modular/material-mapping';
import { paintAssemblyFaces } from './modular/drawing';

export const g10SideProject = (p: Vec3) => ({ x: p.x, y: -p.z });
const sideCamera = (p: Vec3) =>
  point(p.x, (0.55 * p.y - p.z) / 1.3025, (p.y + 0.55 * p.z) / 1.3025);
export function paintG10Side(
  g: ModelLayer,
  parts: PlacedPart[],
  materials: MaterialPalette,
) {
  withDefaultView(() =>
    paintAssemblyFaces(g, g10SideFaces(assemblyFaces(parts)), materials),
  );
}
export function g10SideFaces(faces: Face[]) {
  const identity: PlacedPart = {
    id: 'camera',
    origin: point(),
    position: point(),
    angle: 0,
    shapes: [],
  };
  return faces
    .filter((face) => face.normal.y > 1e-7)
    .map((face) => ({
      ...face,
      mapping: face.material
        ? materialFrame(face.points, identity, g10SideProject)
        : null,
      depth: face.points.reduce((sum, p) => sum + p.y, 0) / face.points.length,
      points: face.points.map(sideCamera),
    }))
    .sort((a, b) => a.depth - b.depth);
}
