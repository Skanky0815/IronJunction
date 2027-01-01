import { ModelLayer } from './model-layer';
import { poseAssembly } from './gpu/gpu-pose';
import { paintAssemblyParts } from './modular/drawing';
import type { PlacedPart } from './modular/assembly';
import type { WorldContext } from './world-view-types';

export function lifeActor(ctx: WorldContext, scenery = false) {
  const layer = new ModelLayer();
  const palette = { ...ctx.artwork.coal, ...ctx.artwork.platform };
  const parent = scenery ? ctx.layers.scenery : ctx.layers.world;
  parent.addChild(layer);
  layer.visible = false;
  let last = '';
  return (key: string, parts?: () => PlacedPart[]) => {
    if (key === last) return false;
    last = key;
    layer.visible = !!parts;
    if (parts) {
      const frame = parts();
      if (!poseAssembly(layer, frame, palette))
        paintAssemblyParts(layer, frame, true, palette, true, false);
    }
    return true;
  };
}
