import { expressModelX } from './express-coach-layout';
import type { ExpressVariant } from './express-coach-spec';
import type { ModelLayer } from './model-layer';
import type { MaterialPalette } from './coal-materials';
import type { PlacedPart } from './modular/assembly';
import { assemblyFaces } from './modular/mesh';
import { paintAssemblyFaces } from './modular/drawing';
import { paintG10Side } from './g10-side-view';
import { orderCoachFaces } from './compartment-coach-paint';
import { gpuActive } from './gpu/gpu-routing';
export function paintExpressLayer(
  g: ModelLayer,
  parts: PlacedPart[],
  palette: MaterialPalette,
  side: boolean,
  variant: ExpressVariant = 'c4u',
) {
  if (side) return paintG10Side(g, parts, palette);
  const faces = assemblyFaces(parts);
  if (gpuActive()) return paintAssemblyFaces(g, faces, palette);
  const planes = assemblyFaces(
    parts
      .filter((p) => p.id.endsWith('roof'))
      .map((p) => ({
        ...p,
        shapes: p.shapes.filter(
          (s) =>
            s.kind === 'surface' &&
            Math.min(...s.points.map((v) => v.x)) ===
              expressModelX(variant, -8.14) &&
            Math.max(...s.points.map((v) => v.x)) ===
              expressModelX(variant, -1.35),
        ),
      })),
  );
  paintAssemblyFaces(g, orderCoachFaces(faces, planes), palette);
}
