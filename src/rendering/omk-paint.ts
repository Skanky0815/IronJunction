import { poseRepeated } from './gpu/gpu-pose';
import { gpuActive } from './gpu/gpu-routing';
import { cacheFlat } from './gpu/gpu-routing';
import { facesViewer } from './modular/assembly';
import { assemblyFaces } from './modular/mesh';
import { ModelLayer } from './model-layer';
import type { MaterialPalette } from './coal-materials';
import type { PlacedPart } from './modular/assembly';
import { paintAssemblyFaces } from './modular/drawing';
import { paintG10Side } from './g10-side-view';

export function paintOmkLayer(
  g: ModelLayer,
  parts: PlacedPart[],
  palette: MaterialPalette,
  side: boolean,
) {
  g.clear();
  if (side) paintG10Side(g, parts, palette);
  else if (gpuActive() && poseRepeated(g, parts, palette)) return;
  else
    paintAssemblyFaces(
      g,
      assemblyFaces(parts).filter(
        (f) => gpuActive() || facesViewer(f.normal) > 1e-7,
      ),
      palette,
    );
}
export function omkLayer(
  parts: PlacedPart[],
  palette: MaterialPalette,
  side: boolean,
) {
  const g = new ModelLayer();
  paintOmkLayer(g, parts, palette, side);
  if (parts.length) cacheFlat(g);
  return g;
}
export function omkPalette(materials: MaterialPalette): MaterialPalette {
  return {
    ...materials,
    wagonInteriorWood: materials.timber ?? materials.sawmillBoard,
    quarryBallast: materials.quarryBallast ?? materials.stone,
    wagonWhite: materials.timber ?? materials.sawmillBoard,
    wagonWood: materials.timber ?? materials.sawmillBoard,
    wagonGreenWood: materials.timber ?? materials.sawmillBoard,
    wagonCabWood: materials.timber ?? materials.sawmillBoard,
    wagonRoof: materials.roofingFelt ?? materials.stone,
  };
}
