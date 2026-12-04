import { assemblyFaces } from './modular/mesh';
import { Graphics } from 'pixi.js';
import type { MaterialPalette } from './coal-materials';
import type { PlacedPart } from './modular/assembly';
import { paintAssemblyFaces } from './modular/drawing';
import { paintG10Side } from './g10-side-view';

export function paintOmkLayer(
  g: Graphics,
  parts: PlacedPart[],
  palette: MaterialPalette,
  side: boolean,
) {
  g.clear();
  if (side) paintG10Side(g, parts, palette);
  else
    paintAssemblyFaces(
      g,
      assemblyFaces(parts).filter((f) => f.normal.z + f.normal.y * 0.55 > 1e-7),
      palette,
    );
}
export function omkLayer(
  parts: PlacedPart[],
  palette: MaterialPalette,
  side: boolean,
) {
  const g = new Graphics();
  paintOmkLayer(g, parts, palette, side);
  if (parts.length) g.cacheAsTexture({ resolution: 64, antialias: true });
  return g;
}
export function omkPalette(materials: MaterialPalette): MaterialPalette {
  return {
    ...materials,
    wagonInteriorWood: materials.timber ?? materials.sawmillBoard,
    quarryBallast: materials.quarryBallast ?? materials.stone,
    wagonWood: materials.timber ?? materials.sawmillBoard,
    wagonCabWood: materials.timber ?? materials.sawmillBoard,
    wagonRoof: materials.roofingFelt ?? materials.stone,
  };
}
