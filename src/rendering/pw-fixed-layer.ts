import { ModelLayer } from './model-layer';
import type { MaterialPalette } from './coal-materials';
import type { PlacedPart } from './modular/assembly';
import { assemblyFaces } from './modular/mesh';
import type { Face } from './modular/mesh';
import { paintAssemblyFaces } from './modular/drawing';
import { coachLayer } from './compartment-coach-paint';
import { gpuActive } from './gpu/gpu-routing';

type Layer = 'empty' | 'cargo';
const canonicalFaces = new Map<Layer, Face[]>();
export function pwFixedLayer(
  parts: PlacedPart[],
  palette: MaterialPalette,
  side: boolean,
  key: Layer,
) {
  if (!gpuActive() || side || parts.some((p) => p.angle !== 0))
    return coachLayer(parts, palette, side);
  let faces = canonicalFaces.get(key);
  if (!faces) {
    faces = assemblyFaces(parts);
    canonicalFaces.set(key, faces);
  }
  const layer = new ModelLayer({ label: 'pw-fixed-' + key });
  paintAssemblyFaces(layer, faces, palette);
  return layer;
}
