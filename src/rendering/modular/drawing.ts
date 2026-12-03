import { paintedLight, paintFaceRim } from './painted-finish';
import { materialMatrix } from './material-mapping';
import type { MaterialPalette } from '../coal-materials';
import type { Face } from './mesh';
import type { Graphics } from 'pixi.js';
import { project } from './assembly';
import type { PlacedPart } from './assembly';
import { assemblyFaces, litColor } from './mesh';
export function paintAssemblyParts(
  g: Graphics,
  parts: PlacedPart[],
  detailed = true,
  materials: MaterialPalette = {},
  painted = false,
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
    g.poly(flat);
    fillFace(g, face, materials, painted);
    if (painted) paintFaceRim(g, face, flat);
  }
}

function fillFace(
  g: Graphics,
  face: Face,
  materials: MaterialPalette,
  painted: boolean,
) {
  const light = painted ? paintedLight(face) : face.light;
  const texture = face.material ? materials[face.material] : null;
  if (!texture || !face.mapping)
    return g.fill({ color: litColor(face.color, light), alpha: face.alpha });
  return g.fill({
    texture,
    alpha: face.alpha,
    color: litColor(0xffffff, light),
    textureSpace: 'global',
    matrix: materialMatrix(
      face.mapping,
      texture.source.width,
      texture.source.height,
    ),
  });
}
