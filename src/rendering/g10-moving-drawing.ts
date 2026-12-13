import { cacheFlat } from './gpu/gpu-routing';
import { Container } from './scene';
import { ModelLayer } from './model-layer';
import type { PlacedPart } from './modular/assembly';
import { point, transform } from './modular/assembly';
import { wagonFrameCenter } from './goods-wagon-frame';
import type { MaterialPalette } from './coal-materials';
import { paintAssemblyParts } from './modular/drawing';
import { paintG10Side } from './g10-side-view';

export function g10DoorLayers(
  parts: PlacedPart[],
  materials: MaterialPalette,
  angle: number,
  sideView: boolean,
  cab: boolean,
) {
  return [-1, 1].map((side) => {
    const door = new Container(),
      g = new ModelLayer();
    const original = parts.find((p) => p.id === `g10:door:${side}`);
    if (original) {
      const p = {
        ...original,
        position: transform(point(-wagonFrameCenter(cab)), point(), angle),
      };
      if (sideView) paintG10Side(g, [p], materials);
      else paintAssemblyParts(g, [p], true, materials, true, false);
    }
    door.addChild(g);
    cacheFlat(door);
    return door;
  });
}
