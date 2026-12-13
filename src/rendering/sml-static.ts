import { ModelLayer } from './model-layer';
import { gpuActive, cacheFlat } from './gpu/gpu-routing';
import { assemblyFaces } from './modular/mesh';
import type { Face } from './modular/mesh';
import type { MaterialPalette } from './coal-materials';
import { paintAssemblyFaces } from './modular/drawing';
import { placedSmlParts } from './sml-model';
import type { SmlLoad } from './sml-spec';
import { omkLayer, omkPalette } from './omk-paint';

const gpuFaces = new Map<string, Face[]>();
const staticParts = (cab: boolean, load: SmlLoad, angle: number) =>
  placedSmlParts(cab, load, angle).filter(
    (p) => !p.id.includes(':wheel-spokes:'),
  );

export function smlStaticLayer(
  cab: boolean,
  load: SmlLoad,
  materials: MaterialPalette,
  angle: number,
  side: boolean,
) {
  const palette = omkPalette(materials);
  if (!gpuActive() || side)
    return omkLayer(staticParts(cab, load, angle), palette, side);
  const key = `${cab}:${load}`;
  let faces = gpuFaces.get(key);
  if (!faces) {
    faces = assemblyFaces(staticParts(cab, load, 0));
    gpuFaces.set(key, faces);
  }
  const g = new ModelLayer({ label: 'sml-static-body' });
  paintAssemblyFaces(g, faces, palette);
  cacheFlat(g);
  return g;
}
